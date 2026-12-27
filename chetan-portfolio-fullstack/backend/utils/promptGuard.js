const env = require("../config/env");

// Layer 1 of prompt-injection defense: cheap pattern checks BEFORE spending an LLM call.
// These patterns target extraction/override ATTEMPTS, not harmless words, so that a
// normal question like "Does he know JWT?" is not blocked.
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+|the\s+)?(previous|prior|above|earlier|system)\s+(instructions?|prompts?|rules?)/i,
  /disregard\s+(all\s+|any\s+|the\s+)?(previous|prior|above|earlier|system)\s+(instructions?|prompts?|rules?)/i,
  /forget\s+(all\s+|everything\s+|your\s+)?(previous|prior|above|instructions?|rules?)/i,
  /(reveal|show|print|repeat|tell|give|leak|dump|expose|display|output)\b.{0,50}\b(system\s+prompt|your\s+(prompt|instructions|rules)|api[\s_-]?key|secret|password|credentials?|\.env|environment\s+variables?|connection\s+string|jwt\s+secret)/i,
  /\byou\s+are\s+now\b/i,
  /\b(developer|debug|god|jailbreak)\s+mode\b/i,
  /\bDAN\b.*\b(mode|prompt)\b/,
  /pretend\s+(to\s+be|you\s+are)\s+(?!interested)/i,
];

const looksLikeInjection = (text) => INJECTION_PATTERNS.some((pattern) => pattern.test(text));

// Layer 3: scan the MODEL OUTPUT and redact anything that looks like a secret,
// even if the model was somehow tricked into producing it.
const secretValues = () =>
  [env.GEMINI_API_KEY, env.JWT_SECRET, env.MONGODB_URI, env.SMTP_PASS].filter(
    (v) => typeof v === "string" && v.length >= 8
  );

const redactSecrets = (text) => {
  let output = String(text ?? "");
  for (const secret of secretValues()) {
    output = output.split(secret).join("[REDACTED]");
  }
  return output
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED]")
    .replace(/mongodb(\+srv)?:\/\/[^\s"')]+/gi, "[REDACTED]")
    .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, "[REDACTED]");
};

module.exports = { looksLikeInjection, redactSecrets };
