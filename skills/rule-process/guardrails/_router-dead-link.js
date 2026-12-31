/** Guardrail `router-dead-link`: Route links that point at no SKILL.md are dead routes. */

import { isProcessRouter } from "./_process-source.js";

export const processRouterDeadLink = {
  id: "router-dead-link",
  label: "Route links resolve to a real SKILL.md",
  description: "Route links that point at no SKILL.md are dead routes.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isProcessRouter(fileName)) {
      return { pass: true, note: "Not the process router guide, skipping" };
    }
    const issues = context.helpers.router.deadLinks(String(code), fileName, context?.fileList);
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Fix the relative link so it resolves to an existing SKILL.md.",
    };
  },
};
