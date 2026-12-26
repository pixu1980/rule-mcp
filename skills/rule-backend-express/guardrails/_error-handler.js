/** Guardrail `express-error-handler` (retained backlog): a four-argument error handler exists. */

// Boundary: this retained backlog id ensures a four-argument error handler
// exists on an app with routes; `express-error-middleware-last` checks the
// order and arity of an existing error handler.

import { isJsFile } from "./_backend-express-source.js";

const ROUTE = /\.(?:get|post|put|patch|delete|all)\s*\(/u;
const ERROR_HANDLER = /app\.use\s*\(\s*(?:async\s*)?(?:function\s*)?\(\s*(?:err|error)\w*\s*,\s*req\s*,\s*res\s*,\s*next\s*\)/iu;

export const expressErrorHandler = {
  id: "express-error-handler",
  label: "Express app registers an error handler",
  description:
    "An Express app with routes and no four-argument error handler lets errors fall through to the default handler or crash the request. Register an error handler after the routes.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an Express application file, skipping" };
    }
    const text = String(code);
    if (!ROUTE.test(text)) return { pass: true, failCount: 0, detail: [] };
    if (ERROR_HANDLER.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["Express app registers routes with no four-argument error handler middleware"],
      suggestion: "Add app.use((err, req, res, next) => ...) after the routes as the final middleware.",
    };
  },
};
