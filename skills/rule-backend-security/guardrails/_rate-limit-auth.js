/** Guardrail `security-rate-limit-auth`: authentication endpoints carry a limiter. */

// Boundary: the inherited `rate-limiting` rule covers the generic API limiter;
// this leaf rule checks the authentication endpoints specifically.

import { isJsFile } from "./_backend-security-source.js";

const AUTH_ROUTE = /\.(?:post|get|put)\s*\(\s*["'`][^"'`]*(?:login|register|signup|password|reset|verify|otp|token|auth)[^"'`]*["'`]/iu;
const LIMITER = /rateLimiter|rateLimit|authRateLimiter|limiter|rate-limit|express-rate-limit/iu;

export const securityRateLimitAuth = {
  id: "security-rate-limit-auth",
  label: "Authentication endpoints are rate limited",
  description: "Login, reset and token endpoints are credential-attack targets; they need a limiter in addition to the generic API rate limit.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!AUTH_ROUTE.test(text) || LIMITER.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["authentication endpoint has no rate limiter (security-rate-limit-auth); inherited rate-limiting covers the generic limit"],
      suggestion: "Register an auth-specific limiter middleware (per account/device) on login, reset and token routes.",
    };
  },
};
