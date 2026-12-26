/** Guardrail `worker-pool-per-request` (backlog): never construct a worker per request. */

// Boundary: the core `node-workers-pool-sized` checks a configured Piscina
// pool sets maxThreads; this retained backlog id checks per-request construction.

import { isJsFile } from "./_backend-workers-source.js";

const ROUTE = /\.(?:get|post|put|patch|delete|all)\s*\(/u;
const NEW_WORKER = /new\s+Worker\s*\(/u;
const POOL_RUN = /(?:pool|workerPool)\.run\s*\(/u;

export const workerPoolPerRequest = {
  id: "worker-pool-per-request",
  label: "Workers are not constructed per request",
  description: "Spawning a Worker inside a request handler pays isolate startup on every call. Reuse a long-lived Piscina pool.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node worker file, skipping" };
    }
    const text = String(code);
    if (!ROUTE.test(text) || !NEW_WORKER.test(text) || POOL_RUN.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["worker constructed per request; reuse a shared pool (worker-pool-per-request)"],
      suggestion: "Create one Piscina pool at startup and call pool.run() from the route handler.",
    };
  },
};
