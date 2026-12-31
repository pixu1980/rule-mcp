/** Guardrail `express-async-errors-forwarded`: async handlers forward rejections on Express 4. */

import { isJsFile } from "./_backend-express-source.js";

const ROUTE = /\.(?:get|post|put|patch|delete|all|use)\s*\(/u;
const ASYNC_HANDLER = /\basync\s*(?:function\s*)?\(/u;
const WRAPPER = /\b(?:asyncHandler|wrapAsync|asyncWrapper|expressAsyncHandler|asyncMiddleware)\s*\(/u;
const TRY_NEXT = /catch\s*\([^)]*\)\s*\{[^}]*\bnext\s*\(/u;

export const expressAsyncErrorsForwarded = {
  id: "express-async-errors-forwarded",
  label: "Async handler errors reach the error middleware",
  description:
    "Express 5 forwards rejected promises from async handlers, but Express 4 leaves an unwrapped async handler rejection unhandled. Wrap async handlers or forward the error to next(error).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an Express application file, skipping" };
    }
    const text = String(code);
    if (!ROUTE.test(text) || !ASYNC_HANDLER.test(text)) return { pass: true, failCount: 0, detail: [] };
    if (WRAPPER.test(text) || TRY_NEXT.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["async route handler has no wrapper or next(error) forwarding; Express 4 leaves the rejection unhandled"],
      suggestion: "Wrap async handlers with an asyncHandler that calls next(error), or use Express 5 which forwards rejected promises.",
    };
  },
};
