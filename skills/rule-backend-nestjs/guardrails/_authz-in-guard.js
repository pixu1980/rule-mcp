/** Guardrail `nestjs-authz-in-guard`: authorization lives in guards, not controllers/services. */

import { isJsFile } from "./_backend-nestjs-source.js";

const CONTROLLER = /@Controller\s*\(/u;
const ROLE = /\.role\b|\bpermissions?\b|\bisAdmin\b|hasRole/iu;
const GUARD = /CanActivate|RolesGuard|AuthGuard|@UseGuards\s*\(/u;

export const nestjsAuthzInGuard = {
  id: "nestjs-authz-in-guard",
  label: "Authorization lives in guards",
  description:
    "Role or permission checks inside a controller or service scatter the authorization contract. Use an AuthGuard/RolesGuard with @UseGuards and keep business methods focused.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a NestJS source file, skipping" };
    }
    const text = String(code);
    if (!CONTROLLER.test(text) || !ROLE.test(text) || GUARD.test(text)) {
      return { pass: true, failCount: 0, detail: [] };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["role/permission check inside a controller or service; move authorization into a guard"],
      suggestion: "Implement an AuthGuard/RolesGuard (CanActivate) and protect routes with @UseGuards.",
    };
  },
};
