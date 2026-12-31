/** Guardrail `node-workers-no-cpu-in-handler`: synchronous CPU work stays out of request handlers. */

import { isJsFile } from "./_backend-workers-source.js";

const HANDLER = /\.(?:get|post|put|patch|delete|all)\s*\(|function\s+handler\b/u;
const SYNC_CPU = /\b(?:pbkdf2Sync|scryptSync|gzipSync|deflateSync|brotliCompressSync)\s*\(/u;
const OFFLOAD = /workerPool|worker_threads|new\s+Worker|Piscina/u;

export const nodeWorkersNoCpuInHandler = {
  id: "node-workers-no-cpu-in-handler",
  label: "No synchronous CPU work in request handlers",
  description: "Synchronous hashing, compression and parsing block the single JS thread for every concurrent request. Offload CPU work to a worker thread.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node worker file, skipping" };
    }
    const text = String(code);
    const match = SYNC_CPU.exec(text);
    if (!match || !HANDLER.test(text) || OFFLOAD.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: [`synchronous CPU work (${match[0]}) inside a request handler blocks the event loop; offload to workers`],
      suggestion: "Move the CPU work into a worker_threads/Piscina worker and await the pool result from the handler.",
    };
  },
};
