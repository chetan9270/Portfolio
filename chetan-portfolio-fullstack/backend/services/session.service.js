const crypto = require("crypto");
const ChatSession = require("../models/ChatSession");
const env = require("../config/env");

const MAX_STORED_MESSAGES = 50; // older messages are dropped: "store only necessary history"

const createSessionId = () => crypto.randomUUID();

// Last N messages, oldest first. This is the model's SHORT-TERM MEMORY.
const getRecentMessages = async (sessionId, limit = env.CHAT_HISTORY_LIMIT) => {
  if (!sessionId) return [];
  const session = await ChatSession.findOne({ sessionId }, { messages: { $slice: -limit } }).lean();
  return (session?.messages || []).map(({ role, content }) => ({ role, content }));
};

const getFullHistory = async (sessionId) => {
  const session = await ChatSession.findOne({ sessionId }).lean();
  return session ? session.messages : null;
};

// One atomic upsert: creates the session on first use, appends the pair, caps the length.
const appendExchange = async (sessionId, userText, assistantText) => {
  const now = new Date();
  await ChatSession.updateOne(
    { sessionId },
    {
      $push: {
        messages: {
          $each: [
            { role: "user", content: userText.slice(0, 4000), createdAt: now },
            { role: "assistant", content: assistantText.slice(0, 4000), createdAt: now },
          ],
          $slice: -MAX_STORED_MESSAGES,
        },
      },
      $set: { lastActivityAt: now },
    },
    { upsert: true }
  );
};

module.exports = { createSessionId, getRecentMessages, getFullHistory, appendExchange };
