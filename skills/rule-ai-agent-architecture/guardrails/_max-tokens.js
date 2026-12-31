/** Guardrail `ai-max-tokens`: every generation declares an output token cap. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: OWASP Top 10 for LLM Applications (LLM10 unbounded consumption), NIST AI RMF.
const MODEL_CALL = /\.(?:chat\.completions\.create|responses\.create|generate|generateContent|invokeModel)\s*\(/u;
const CAP = /max_(?:output_)?tokens\s*:|maxTokens\s*:|maxOutputTokens\s*:|max_completion_tokens\s*:/u;

export const aiMaxTokens = {
  id: "ai-max-tokens",
  label: "Generations set a max-tokens cap",
  description: "A generation with no output cap can spend unbounded tokens and time (OWASP Top 10 LLM10, NIST AI RMF).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    if (!MODEL_CALL.test(text) || CAP.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["generation has no max_tokens output cap"],
      suggestion: "Set max_tokens (or max_output_tokens) on every generation call.",
    };
  },
};
