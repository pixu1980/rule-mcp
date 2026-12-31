/** Guardrail `router-no-stale-name`: no reference to a skill that no longer exists (slash commands are not skill ids). */

import { isProcessRouter } from "./_process-source.js";

export const processRouterNoStaleName = {
  id: "router-no-stale-name",
  label: "No stale skill names",
  description: "A reference to a skill that no longer exists breaks the route; slash commands such as /rule-compress are not skill ids.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isProcessRouter(fileName)) {
      return { pass: true, note: "Not the process router guide, skipping" };
    }
    const withoutCommands = String(code).replace(/\/rule-[a-z0-9-]+/gu, "");
    const issues = context?.helpers?.router?.staleNames(withoutCommands, context?.fileList) ?? [];
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Point at an existing skill name.",
    };
  },
};
