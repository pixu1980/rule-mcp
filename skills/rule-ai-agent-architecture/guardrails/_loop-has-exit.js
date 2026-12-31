/** Guardrail `agent-loop-has-exit`: every agent loop has an exit or iteration cap. */

import { isJsFile } from "./_ai-agent-source.js";

const INFINITE = /\bwhile\s*\(\s*true\s*\)|\bfor\s*\(\s*;\s*;\s*\)/u;
const EXIT = /\bbreak\b|\breturn\b|\bthrow\b|max(?:Steps|Iterations|Turns)|stepCount|iteration\s*</iu;

export const agentLoopHasExit = {
  id: "agent-loop-has-exit",
  label: "Agent loops have an exit condition",
  description: "A degenerate loop is a design error, not a model error: every while(true) loop needs a break, throw or iteration cap.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI agent source file, skipping" };
    }
    const text = String(code);
    if (!INFINITE.test(text) || EXIT.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["unbounded agent loop with no iteration cap or termination predicate"],
      suggestion: "Use for (i < maxSteps) or add a break on done plus a hard iteration cap.",
    };
  },
};
