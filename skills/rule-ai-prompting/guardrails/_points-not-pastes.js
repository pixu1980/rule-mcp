/** Guardrail `ai-prompt-points-not-pastes`: point at a path and range instead of pasting a file. */

import { isJsFile } from "./_ai-prompting-source.js";

const PASTE = /\$\{\s*readFileSync\s*\(|\+\s*readFileSync\s*\(|(?:prompt|context|message)[\s\S]{0,100}readFileSync\s*\(/u;

export const aiPromptPointsNotPastes = {
  id: "ai-prompt-points-not-pastes",
  label: "Prompt points at a path and range instead of pasting files",
  description: "Pasting a whole file into a prompt spends thousands of tokens and ages silently. Point at the path and line range and let retrieval fetch the matching section.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI prompting file, skipping" };
    }
    if (!PASTE.test(String(code))) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["prompt pastes a whole file instead of pointing at a path and range (ai-prompt-points-not-pastes)"],
      suggestion: "Give the path and line range (rule_tool_read) instead of embedding readFileSync output in the prompt.",
    };
  },
};
