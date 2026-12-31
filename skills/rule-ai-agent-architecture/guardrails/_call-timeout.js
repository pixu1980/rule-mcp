/** Guardrail `ai-call-timeout`: every model call carries a timeout. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: OWASP Top 10 for LLM Applications (LLM10 unbounded consumption), NIST AI RMF.
const MODEL_CALL = /\.(?:chat\.completions\.create|responses\.create|generate|generateContent|invokeModel)\s*\(/u;
const TIMEOUT = /timeout\s*:|AbortSignal\.timeout|signal\s*:/u;

export const aiCallTimeout = {
  id: "ai-call-timeout",
  label: "Model calls have a timeout",
  description: "A model call with no timeout can hang a request or worker forever (OWASP Top 10 LLM10, NIST AI RMF).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    if (!MODEL_CALL.test(text) || TIMEOUT.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["model call has no timeout or abort signal"],
      suggestion: "Pass timeout: ms or signal: AbortSignal.timeout(ms) to every model call.",
    };
  },
};
