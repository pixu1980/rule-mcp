/** Guardrail `env-validation-at-boot` (backlog): security env vars are schema-validated at boot. */

// Boundary: `rule-backend-node`'s `node-env-validated-at-boot` checks
// process.env reads at use sites; this retained backlog id checks security env
// vars pass through a schema at boot.

import { isJsFile } from "./_backend-security-source.js";

const SECURITY_ENV = /process\.env\.(?:JWT_SECRET|SESSION_SECRET|API_KEY|DATABASE_URL|ENCRYPTION_KEY)\b/u;
const SCHEMA = /z\.object|schema\.parse|z\.string|envSchema|validateEnv|parseEnv/iu;

export const envValidationAtBoot = {
  id: "env-validation-at-boot",
  label: "Security env vars are validated at boot",
  description: "Reading JWT_SECRET, DATABASE_URL or API keys directly from process.env leaves misconfiguration to runtime. Validate a schema once at boot.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!SECURITY_ENV.test(text) || SCHEMA.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["security env var read without schema validation at boot (env-validation-at-boot)"],
      suggestion: "Validate process.env with a zod/schema object in initEnv.ts before the server starts.",
    };
  },
};
