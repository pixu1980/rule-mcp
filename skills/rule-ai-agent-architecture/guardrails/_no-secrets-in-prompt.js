/** Guardrail `ai-no-secrets-in-prompt`: credentials never enter prompts or messages. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: OWASP Top 10 for LLM Applications (LLM06 sensitive information disclosure), NIST AI RMF.
const PROMPT = /\b(?:prompt|messages|content)\b/u;
const SECRET = /process\.env\.[A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD)/u;

export const aiNoSecretsInPrompt = {
  id: "ai-no-secrets-in-prompt",
  label: "Prompts carry no secrets",
  description: "An API key or secret interpolated into a prompt leaves the server's trust boundary and can be echoed or logged (OWASP LLM06, NIST AI RMF).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    if (!PROMPT.test(text) || !SECRET.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["secret from process.env is interpolated into a prompt/message (ai-no-secrets-in-prompt)"],
      suggestion: "Keep credentials server-side in the client configuration; send only user-visible text in prompts.",
    };
  },
};
