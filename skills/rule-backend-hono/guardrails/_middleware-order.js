/** Guardrail `hono-middleware-order`: auth and validation run before the handlers that need them. */

import { isJsFile } from "./_backend-hono-source.js";

const ROUTE = /\.(?:get|post|put|patch|delete|all)\s*\(/gu;
const AUTH_USE = /\.use\s*\([^)]*?(?:auth|jwt|zod|validat|permission)[^)]*\)/giu;

export const honoMiddlewareOrder = {
  id: "hono-middleware-order",
  label: "Auth and validation middleware run before routes",
  description: "Hono runs middleware in registration order; auth or validation registered after the route never protects that handler.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Hono route file, skipping" };
    }
    const text = String(code);
    let firstRoute = Number.POSITIVE_INFINITY;
    for (const match of text.matchAll(ROUTE)) firstRoute = Math.min(firstRoute, match.index ?? 0);
    if (firstRoute === Number.POSITIVE_INFINITY) return { pass: true, failCount: 0, detail: [] };
    for (const match of text.matchAll(AUTH_USE)) {
      if ((match.index ?? 0) > firstRoute) {
        return {
          pass: false,
          failCount: 1,
          detail: ["auth or validation middleware registered after a route; register middleware before handlers"],
          suggestion: "Register app.use auth and validator middleware before the route registration it protects.",
        };
      }
    }
    return { pass: true, failCount: 0, detail: [] };
  },
};
