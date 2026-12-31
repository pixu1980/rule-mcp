/** Guardrail `security-authz-per-route`: every authenticated route has an authorization decision. */

import { isJsFile } from "./_backend-security-source.js";

const ROUTE = /\.(?:get|post|put|patch|delete|all)\s*\(/u;
const AUTH = /\b(?:requireAuth|requireUser|authenticate|isAuthenticated)\b/u;
const AUTHZ = /\b(?:requireRole|requirePermission|authorize|authz|can\s*\(|permission|role\s*[=:])/iu;

export const securityAuthzPerRoute = {
  id: "security-authz-per-route",
  label: "Authenticated routes decide authorization",
  description: "Authentication proves who called; each route still needs an authorization decision (role, permission, ownership or policy) before it acts.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!ROUTE.test(text) || !AUTH.test(text) || AUTHZ.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["route authenticates the caller but has no authorization decision"],
      suggestion: "Add an authorization guard or policy check (requireRole/permission/can) to the route.",
    };
  },
};
