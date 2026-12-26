/** Guardrail `express-error-middleware-last`: the four-argument error handler is registered last. */

// Boundary: this rule checks order and arity of an existing error handler;
// the retained backlog id `express-error-handler` checks that one exists.

import { isJsFile } from "./_backend-express-source.js";

const ERROR_HANDLER = /app\.use\s*\(\s*(?:async\s*)?(?:function\s*)?\(\s*(?:err|error)\w*\s*,\s*req\s*,\s*res(?:\s*,[^)]*)?\)/giu;
const ROUTE = /\.(?:get|post|put|patch|delete|all)\s*\(/u;

export const expressErrorMiddlewareLast = {
  id: "express-error-middleware-last",
  label: "Error middleware is registered last",
  description:
    "Express recognizes an error handler only when it takes four arguments (err, req, res, next) and routes are registered before it; a three-argument or early handler never sees downstream errors.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an Express application file, skipping" };
    }
    const text = String(code);
    const handlers = [...text.matchAll(ERROR_HANDLER)];
    if (handlers.length === 0) return { pass: true, failCount: 0, detail: [] };
    const detail = [];
    for (const handler of handlers) {
      const params =
        handler[0]
          .match(/\(([^)]*)\)/u)?.[1]
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean) ?? [];
      if (params.length < 4) {
        detail.push("error handler must take four arguments (err, req, res, next)");
      }
      const after = text.slice((handler.index ?? 0) + handler[0].length);
      if (ROUTE.test(after)) {
        detail.push("error handler is registered before routes; register it last");
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Register a four-argument error handler after every route and middleware, as the final app.use call.",
    };
  },
};
