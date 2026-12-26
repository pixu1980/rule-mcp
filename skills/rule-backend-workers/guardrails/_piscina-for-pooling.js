/** Guardrail `node-workers-piscina-for-pooling`: hand-rolled pools give way to piscina. */

import { isJsFile } from "./_backend-workers-source.js";

const NEW_WORKER = /new\s+Worker\s*\(/u;
const HANDROLLED = /workers?\s*=\s*\[|\.push\s*\(\s*worker\b|availableWorkers|workerPool\s*=\s*\[/iu;
const PISCINA = /Piscina|piscina/u;

export const nodeWorkersPiscinaForPooling = {
  id: "node-workers-piscina-for-pooling",
  label: "Use piscina for worker pooling",
  description: "A hand-rolled worker array reinvents queueing, idle timeout and error handling. Use the configured Piscina pool.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node worker file, skipping" };
    }
    const text = String(code);
    if (!NEW_WORKER.test(text) || !HANDROLLED.test(text) || PISCINA.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["hand-rolled worker pool; use Piscina (node-workers-piscina-for-pooling)"],
      suggestion: "Replace the worker array with new Piscina({ filename, maxThreads }) and pool.run().",
    };
  },
};
