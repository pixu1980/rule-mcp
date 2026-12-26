/** Guardrail `workers-no-duplicate-budget-numbers`: budget numbers point at rule-platform-web. */

import { isMarkdown } from "./_workers-source.js";

const TERMS = /\b(?:INP|LoAF|LCP)\b/u;
const LITERAL = /\b(?:INP|LoAF|LCP)\b[^\n]{0,40}\b(?:budget|threshold|target)\b[^\n]{0,30}\d/iu;
const OWNER_TARGET = /^\s*(?:budget|target|threshold)\b[^\n]*\b(?:INP|LoAF|LCP)\b[^\n]*\d/iu;

export const workersNoDuplicateBudgetNumbers = {
  id: "workers-no-duplicate-budget-numbers",
  label: "No duplicated performance budget numbers",
  description:
    "INP, LoAF and LCP numeric budgets are owned by rule-platform-web. Restating the numbers in this leaf creates a second table that drifts from the platform umbrella.",
  check: (code, context) => {
    if (!isMarkdown(context?.fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    const lines = String(code).split("\n");
    let inFence = false;
    const detail = [];
    for (const line of lines) {
      if (line.trimStart().startsWith("```")) {
        inFence = !inFence;
        continue;
      }
      if (inFence || !TERMS.test(line)) continue;
      if (LITERAL.test(line) || OWNER_TARGET.test(line)) {
        detail.push(`restated budget number (owned by rule-platform-web): ${line.trim()}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Delete the numbers and point at rule-platform-web for INP, LoAF and LCP budgets.",
    };
  },
};
