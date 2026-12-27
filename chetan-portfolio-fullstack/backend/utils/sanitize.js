// Cleans free text that will be shown to the LLM or stored.
// - removes control characters (keeps \n and \t)
// - removes invisible characters often used to hide instructions
//   (keeps U+200C/U+200D because Hindi conjuncts need them)
// - normalizes unicode so look-alike (full-width) characters are detected by guards
// - collapses excessive whitespace
const INVISIBLE = /[\u200B\u200E\u200F\u2060\uFEFF]/g;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const sanitizeText = (value) =>
  String(value ?? "")
    .normalize("NFKC")
    .replace(CONTROL, "")
    .replace(INVISIBLE, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// Recursively checks an object for MongoDB operator-style keys ("$ne", "a.b").
const hasOperatorKeys = (value) => {
  if (Array.isArray(value)) return value.some(hasOperatorKeys);
  if (value && typeof value === "object") {
    return Object.entries(value).some(
      ([key, nested]) => key.startsWith("$") || key.includes(".") || hasOperatorKeys(nested)
    );
  }
  return false;
};

module.exports = { sanitizeText, hasOperatorKeys };
