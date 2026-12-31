/** Guardrail `workers-listed-in-dispatcher`: the rule-mcp dispatcher lists the workers leaf. */

import { isDispatcher } from "./_workers-source.js";

const ROW = /\[rule-frontend-workers\]\([^)]*rule-frontend-workers\/SKILL\.md\)/u;

export const workersListedInDispatcher = {
  id: "workers-listed-in-dispatcher",
  label: "Workers leaf is listed in the dispatcher",
  description: "The rule-mcp dispatcher must carry a row for rule-frontend-workers; without it the workers skill is not reachable from the central index.",
  check: (code, context) => {
    if (!isDispatcher(context?.fileName)) {
      return { pass: true, note: "Not the rule-mcp dispatcher, skipping" };
    }
    if (ROW.test(String(code))) {
      return { pass: true, note: "Dispatcher lists rule-frontend-workers" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["rule-mcp dispatcher has no row for rule-frontend-workers"],
      suggestion: "Add a rule-frontend-workers row linking ../rule-frontend-workers/SKILL.md in skills/rule/SKILL.md.",
    };
  },
};
