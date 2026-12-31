/** Guardrail `router-quick-selection`: A table row the Quick Selection never mentions is a route a reader cannot pick. */

import { isStyleguideRouter } from "./_styleguide-source.js";

export const styleguideRouterQuickSelection = {
  id: "router-quick-selection",
  label: "Every route row is reachable from Quick Selection",
  description: "A table row the Quick Selection never mentions is a route a reader cannot pick.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isStyleguideRouter(fileName)) {
      return { pass: true, note: "Not the styleguide router guide, skipping" };
    }
    const issues = context.helpers.router.unreachableRows(String(code));
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Mention every table row from the Quick Selection Guide.",
    };
  },
};
