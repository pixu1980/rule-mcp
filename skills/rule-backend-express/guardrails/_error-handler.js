/** Guardrail `express-error-handler` (retained backlog): a four-argument error handler exists. */

// Boundary: this retained backlog id ensures a four-argument error handler
// exists on an app with routes; `express-error-middleware-last` checks the
// order and arity of an existing error handler.

import { isJsFile } from "./_backend-express-source.js";

const ROUTE = /\.(?:get|post|put|patch|delete|all)\s*\(/u;
const USE_HANDLER = /app\.use\s*\(\s*(?:async\s*)?(?:function\s*)?\(([^)]*)\)\s*(?:=>|\{)/giu;

function hasErrorHandler(text) {
  return [...text.matchAll(USE_HANDLER)].some((match) => {
    const params = match[1]
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const first = /^\s*(?:\.\.\.)?([A-Za-z_$][\w$]*)/u.exec(params[0] ?? "")?.[1] ?? "";
    return /^(?:err|error)\w*/iu.test(first) && params.length === 4;
  });
}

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
    if (hasErrorHandler(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["Express app registers routes with no four-argument error handler middleware"],
      suggestion: "Add app.use((err, req, res, next) => ...) after the routes as the final middleware.",
    };
  },
};
