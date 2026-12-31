/** Guardrail `context-budget-stated`: a delegation decision states a window or token budget. */

import { isJsFile } from "./_ai-context-source.js";

const DELEGATION = /\blevel\s*:\s*["'](?:completion|instruction|task|supervision|autonomy)["']/iu;
const BUDGET = /\b(?:tokenBudget|token_budget|contextWindow|context_window|tokenLimit|budget|maxTokens|max_tokens|window)\b/iu;

export const contextBudgetStated = {
  id: "context-budget-stated",
  label: "Delegation states a context budget",
  description: "A delegation decision with no window or token budget named is a preference, not a budget. State the limit alongside the level.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI context file, skipping" };
    }
    const text = String(code);
    if (!DELEGATION.test(text) || BUDGET.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["delegation decision has no window or token budget stated (context-budget-stated)"],
      suggestion: "Add tokenBudget/contextWindow to the delegation config and compare against it.",
    };
  },
};
