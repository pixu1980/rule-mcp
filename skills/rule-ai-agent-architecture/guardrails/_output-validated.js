/** Guardrail `ai-output-validated`: model output is validated against its schema before use. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: OWASP Top 10 for LLM Applications (LLM05 improper output handling), NIST AI RMF.
const MODEL_CALL = /\.(?:chat\.completions\.create|responses\.create|generate|generateContent|invokeModel)\s*\(/u;
const VALIDATED = /\.(?:parse|safeParse)\s*\(|validate(?:Output|Schema)?\s*\(|OutputSchema|response_format|z\.object|ajv/iu;

export const aiOutputValidated = {
  id: "ai-output-validated",
  label: "Model output is validated before use",
  description: "Model output is untrusted text; parse and validate it against the expected schema before acting on it (OWASP LLM05, NIST AI RMF).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    if (!MODEL_CALL.test(text) || VALIDATED.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["model output used without validation against a schema"],
      suggestion: "Parse the model output through a schema (Zod/JSON Schema) before reading fields.",
    };
  },
};
