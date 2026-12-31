/** Guardrail `node-scaffold-matches-framework-rules`: generated Express bootstrap obeys Express rules. */

import { isJsFile } from "./_backend-node-source.js";

const EXPRESS = /from\s+["']express["']|\bexpress\s*\(|\bapp\.listen\s*\(/u;
const ROUTE = /\.(?:get|post|put|patch|delete|all)\s*\(/u;
const ASYNC_HANDLER = /\basync\s*(?:function\s*)?\(/u;
const WRAPPER = /\b(?:asyncHandler|wrapAsync|asyncWrapper|expressAsyncHandler|asyncMiddleware)\s*\(/u;
const TRY_NEXT = /catch\s*\([^)]*\)\s*\{[^}]*\bnext\s*\(/u;
const ERROR_HANDLER = /app\.use\s*\(\s*(?:async\s*)?(?:function\s*)?\(\s*(?:err|error)\w*\s*,\s*req\s*,\s*res\s*,\s*next\s*\)/iu;
const LISTEN = /\.listen\s*\(/u;
const SIGTERM = /process\.on\s*\(\s*["']SIGTERM["']/u;
const CLOSE = /\.close\s*\(/u;

export const nodeScaffoldMatchesFrameworkRules = {
  id: "node-scaffold-matches-framework-rules",
  label: "Generated Express bootstrap follows the framework leaf",
  description:
    "A scaffolding runbook must generate code the owning framework leaf accepts. The Express bootstrap wraps async handlers, registers a four-argument error handler last and shuts down on SIGTERM before exit.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Node scaffold file, skipping" };
    }
    const text = String(code);
    if (!EXPRESS.test(text)) return { pass: true, failCount: 0, detail: [] };
    const detail = [];
    if (ROUTE.test(text) && ASYNC_HANDLER.test(text) && !WRAPPER.test(text) && !TRY_NEXT.test(text)) {
      detail.push("generated Express bootstrap breaks rule-backend-express: async handler has no wrapper or next(error) forwarding");
    }
    if (ROUTE.test(text) && !ERROR_HANDLER.test(text)) {
      detail.push("generated Express bootstrap breaks rule-backend-express: no four-argument error handler registered last");
    }
    if (LISTEN.test(text) && (!SIGTERM.test(text) || !CLOSE.test(text))) {
      detail.push("generated Express bootstrap breaks rule-backend-express: no SIGTERM graceful shutdown with server.close()");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Generate the Express app with asyncHandler, a final four-argument error middleware and SIGTERM server.close before exit.",
    };
  },
};
