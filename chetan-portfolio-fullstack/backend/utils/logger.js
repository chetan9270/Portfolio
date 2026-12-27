// Minimal leveled logger. JSON lines in production (easy to search in Render logs),
// readable text in development. Never log secrets or full request bodies.
const isProduction = process.env.NODE_ENV === "production";

const write = (level, args) => {
  const message = args
    .map((a) => (a instanceof Error ? a.message : typeof a === "string" ? a : JSON.stringify(a)))
    .join(" ");
  if (isProduction) {
    console[level === "info" ? "log" : level](
      JSON.stringify({ level, time: new Date().toISOString(), message })
    );
  } else {
    console[level === "info" ? "log" : level](`[${level.toUpperCase()}] ${message}`);
  }
};

module.exports = {
  info: (...args) => write("info", args),
  warn: (...args) => write("warn", args),
  error: (...args) => write("error", args),
};
