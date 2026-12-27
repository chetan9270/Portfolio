const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");
const { sanitizeText } = require("../utils/sanitize");
const { looksLikeInjection, redactSecrets } = require("../utils/promptGuard");
const { generateText } = require("./ai.service");
const { semanticSearch, getDocumentsBySlug, getDocumentsByType, getAllDocuments } = require("./retrieval.service");
const { createSessionId, getRecentMessages, appendExchange } = require("./session.service");
const prompts = require("./prompts");

const MAX_CONTEXT_CHARS = 24000; // keeps the prompt (and cost) bounded as the portfolio grows

const REFUSAL_TEXT = {
  en: "I can only help with questions about this portfolio, and I can't share internal instructions or credentials. Feel free to ask about projects, skills, or education!",
  hi: "मैं केवल इस पोर्टफोलियो से जुड़े सवालों में मदद कर सकता हूँ, और आंतरिक निर्देश या क्रेडेंशियल साझा नहीं कर सकता। प्रोजेक्ट्स, स्किल्स या शिक्षा के बारे में पूछिए!",
};
const NO_KNOWLEDGE_TEXT = {
  en: "I don't have any portfolio information loaded yet, so I can't answer that right now.",
  hi: "मेरे पास अभी पोर्टफोलियो की जानकारी लोड नहीं है, इसलिए मैं अभी इसका उत्तर नहीं दे सकता।",
};
const EMPTY_ANSWER_TEXT = {
  en: "I couldn't generate an answer to that. Could you rephrase your question?",
  hi: "मैं इसका उत्तर तैयार नहीं कर सका। क्या आप अपना प्रश्न दोबारा लिख सकते हैं?",
};

// Follow-ups like "Explain the first one" can't be searched as-is. We ask the LLM to
// rewrite them into a standalone question, used ONLY for retrieval.
const condenseQuestion = async (history, question) => {
  if (history.length === 0) return question;
  const transcript = history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content.slice(0, 500)}`)
    .join("\n");
  try {
    const rewritten = await generateText({
      systemPrompt: prompts.CONDENSE_SYSTEM_PROMPT,
      userMessage: `Conversation:\n${transcript}\n\nFollow-up question: ${question}`,
    });
    return sanitizeText(rewritten).slice(0, 300) || question;
  } catch (err) {
    logger.warn("Question condensing failed, using original question");
    return question;
  }
};

const limitContext = (docs) => {
  const kept = [];
  let total = 0;
  for (const doc of docs) {
    total += doc.text.length;
    if (total > MAX_CONTEXT_CHARS) break;
    kept.push(doc);
  }
  return kept;
};

const toSources = (docs) => {
  const seen = new Set();
  return docs
    .map((d) => ({ type: d.metadata.type, title: d.metadata.title, slug: d.metadata.slug, score: d.score }))
    .filter((s) => {
      const key = `${s.type}|${s.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(({ score, ...rest }) => (typeof score === "number" ? { ...rest, score: Number(score.toFixed(3)) } : rest));
};

/**
 * The whole RAG pipeline.
 *
 * mode:
 *   "chat" | "resume"  -> semantic search over the question
 *   "recommend"        -> semantic search over projects only
 *   "recruiter"        -> the full knowledge base (it's small), no search
 *   "project"          -> every chunk of one project (metadata slug), no search
 */
const answer = async ({ mode = "chat", question, language = "en", sessionId, slug }) => {
  const currentSessionId = sessionId || createSessionId();

  // Guard 1: obvious prompt-injection attempts never reach the LLM.
  if (looksLikeInjection(question)) {
    logger.warn(`Blocked suspected prompt injection (mode=${mode})`);
    return { answer: REFUSAL_TEXT[language], sessionId: currentSessionId, sources: [], blocked: true };
  }

  const history = await getRecentMessages(sessionId);

  // 1. Retrieve relevant documents.
  let docs;
  if (mode === "recruiter") {
    docs = await getAllDocuments();
  } else if (mode === "project") {
    docs = await getDocumentsBySlug(slug);
    if (docs.length === 0) {
      throw new ApiError(404, "Project not found in the knowledge base. Add it and re-run the ingestion.");
    }
  } else {
    const searchText = await condenseQuestion(history, question);
    const options = mode === "recommend" ? { types: ["project"], k: 6 } : {};
    docs = await semanticSearch(searchText, options);
    // The coverage document tells the model what is missing; always include it for open-ended chat.
    if (mode === "chat" || mode === "resume") {
      const coverage = await getDocumentsByType("coverage"); // plain lookup: no embedding call needed
      docs = [...docs, ...coverage.filter((c) => !docs.some((d) => d.metadata.title === c.metadata.title))];
    }
  }

  if (docs.length === 0) {
    logger.warn("Retrieval returned no documents. Has `npm run ingest` run and is the Atlas index READY?");
    return { answer: NO_KNOWLEDGE_TEXT[language], sessionId: currentSessionId, sources: [] };
  }
  docs = limitContext(docs);

  // 2. Build prompts and 3. call the LLM.
  const systemPrompt = prompts.buildSystemPrompt({ language, modeInstructions: prompts.MODE_INSTRUCTIONS[mode] });
  const userMessage = prompts.buildUserMessage({ docs, question });
  const raw = await generateText({ systemPrompt, history, userMessage });

  // Guard 3: never let a secret leave the server, even if the model produced one.
  const finalAnswer = redactSecrets(raw) || EMPTY_ANSWER_TEXT[language];

  // 4. Remember the exchange (only after success, so failed calls don't pollute history).
  await appendExchange(currentSessionId, question, finalAnswer);

  return { answer: finalAnswer, sessionId: currentSessionId, sources: toSources(docs) };
};

module.exports = { answer, condenseQuestion, toSources, limitContext };
