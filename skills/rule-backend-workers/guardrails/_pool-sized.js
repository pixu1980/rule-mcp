/** Guardrail `node-workers-pool-sized`: configured worker pools carry a size limit. */

// Boundary: this core rule checks a configured Piscina pool sets maxThreads;
// the retained backlog `worker-pool-per-request` checks per-request construction.

import { isJsFile } from "./_backend-workers-source.js";

const PISCINA = /new\s+Piscina\s*\(/u;
const SIZED = /maxThreads\s*:/u;

export const nodeWorkersPoolSized = {
  id: "node-workers-pool-sized",
  label: "Worker pools have a size limit",
  description: "A Piscina pool with no maxThreads can grow with concurrency and starve the process. Tune maxThreads to the CPU count.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node worker file, skipping" };
    }
    const text = String(code);
    if (!PISCINA.test(text) || SIZED.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["Piscina pool has no maxThreads size limit"],
      suggestion: "Set maxThreads (for example os.availableParallelism() or 4) on the Piscina pool.",
    };
  },
};
