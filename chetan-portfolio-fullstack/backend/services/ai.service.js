const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { SystemMessage, HumanMessage, AIMessage } = require("@langchain/core/messages");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

// Created lazily (on first use) and then reused: one client for the whole process.
let chatModel;
const getChatModel = () => {
  if (!chatModel) {
    chatModel = new ChatGoogleGenerativeAI({
      model: env.GEMINI_CHAT_MODEL,
      apiKey: env.GEMINI_API_KEY, // read from the environment, never from code
      temperature: 0.2, // low = factual and consistent, which is what a portfolio bot needs
      maxOutputTokens: env.LLM_MAX_OUTPUT_TOKENS, // hard cap on answer length (and cost)
      maxRetries: 1,
    });
  }
  return chatModel;
};

// Gemini can return a plain string or an array of content parts. Normalize to text.
const extractText = (content) => {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.type === "text" ? part.text : ""))
      .join("");
  }
  return "";
};

// history: [{ role: "user" | "assistant", content: string }]
const toLangChainMessages = (history) =>
  history.map((m) => (m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)));

// Turn low-level provider failures into safe API errors (never leak provider details).
const mapLlmError = (err) => {
  const message = String(err?.message || "");
  if (err?.name === "TimeoutError" || err?.name === "AbortError" || /aborted|timed? ?out/i.test(message)) {
    return new ApiError(504, "The AI assistant took too long to respond. Please try again.");
  }
  if (err?.status === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(message)) {
    return new ApiError(503, "The AI assistant is busy right now. Please try again shortly.");
  }
  return new ApiError(502, "The AI assistant is temporarily unavailable.");
};

/**
 * Sends [system prompt] + [recent history] + [new human message] to Gemini.
 * Returns the model's text answer.
 */
const generateText = async ({ systemPrompt, history = [], userMessage }) => {
  const messages = [
    new SystemMessage(systemPrompt),
    ...toLangChainMessages(history),
    new HumanMessage(userMessage),
  ];

  try {
    const response = await getChatModel().invoke(messages, {
      signal: AbortSignal.timeout(env.LLM_TIMEOUT_MS), // LLM timeout handling
    });
    const text = extractText(response.content).trim();
    if (!text) {
      logger.warn("LLM returned an empty response");
      return "";
    }
    return text;
  } catch (err) {
    logger.error("LLM call failed:", err.message);
    throw mapLlmError(err);
  }
};

module.exports = { generateText, extractText, mapLlmError };
