/** Guardrail `graceful-shutdown` (backlog): SIGTERM closes resources before exit. */

// Boundary: this Node leaf rule covers process lifecycle across servers,
// workers and pools; the Express leaf's `express-graceful-shutdown` covers
// Express server-specific shutdown wiring.

import { isJsFile } from "./_backend-node-source.js";

const SERVER = /\.listen\s*\(|\bcreateServer\s*\(|new\s+Server\s*\(/u;
const SIGTERM = /process\.on\s*\(\s*["']SIGTERM["']/u;
const CLOSE = /\.close\s*\(/u;
const EXIT = /process\.exit\s*\(/u;

export const gracefulShutdown = {
  id: "graceful-shutdown",
  label: "Process shuts down gracefully on SIGTERM",
  description: "On SIGTERM the server, workers and pools must close before process.exit; an immediate exit drops in-flight work.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node server file, skipping" };
    }
    const text = String(code);
    if (!SERVER.test(text)) return { pass: true, failCount: 0, detail: [] };
    const detail = [];
    if (!SIGTERM.test(text)) {
      detail.push("Node server has no SIGTERM handler; add graceful shutdown with close()");
    } else if (EXIT.test(text) && !CLOSE.test(text)) {
      detail.push("SIGTERM calls process.exit before close(); in-flight work is dropped");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "On SIGTERM stop accepting connections, close the server and pools, then exit.",
    };
  },
};
