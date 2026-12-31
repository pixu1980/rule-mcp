/** Guardrail `ai-tool-schema`: every tool carries a schema the model can be held to. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: OWASP Top 10 for LLM Applications (excessive agency / prompt injection).
const TOOL = /\{[^{}]*\bname\s*:\s*["'][^"']+["'][^{}]*\b(?:execute|handler|run)\b[^{}]*\}/gu;

export const aiToolSchema = {
  id: "ai-tool-schema",
  label: "Tools declare an input schema",
  description: "A tool declared without a schema the model can be held to invites malformed arguments and prompt-injected calls (OWASP Top 10 for LLM Applications).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(TOOL)) {
      if (!/\b(?:inputSchema|parameters|schema)\s*:/u.test(match[0])) {
        detail.push("tool declared without an input schema the model can be held to");
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Declare inputSchema/parameters on every tool definition and validate the arguments before execution.",
    };
  },
};
