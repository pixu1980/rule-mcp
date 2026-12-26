/** Guardrail `express-graceful-shutdown`: SIGTERM closes the server before exit. */

import { isJsFile } from "./_backend-express-source.js";

const LISTEN = /\.listen\s*\(/u;
const SIGTERM = /process\.on\s*\(\s*["']SIGTERM["']/u;
const CLOSE = /\.close\s*\(/u;
const EXIT = /process\.exit\s*\(/u;

export const expressGracefulShutdown = {
  id: "express-graceful-shutdown",
  label: "Express server shuts down gracefully",
  description: "On SIGTERM the HTTP server must stop accepting connections and close before the process exits; an immediate process.exit drops in-flight requests.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an Express server file, skipping" };
    }
    const text = String(code);
    if (!LISTEN.test(text)) return { pass: true, failCount: 0, detail: [] };
    const detail = [];
    if (!SIGTERM.test(text)) {
      detail.push("server has no SIGTERM handler; add graceful shutdown with server.close()");
    } else if (EXIT.test(text) && !CLOSE.test(text)) {
      detail.push("SIGTERM calls process.exit before server.close(); in-flight requests are dropped");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "On SIGTERM call server.close() and only exit after the close callback (and close the database pool).",
    };
  },
};
