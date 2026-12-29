/** Guardrail `router-no-stale-name`: A reference to a skill that no longer exists breaks the route. */

import { isToolchainRouter } from "./_toolchain-source.js";

export const toolchainRouterNoStaleName = {
  id: "router-no-stale-name",
  label: "No stale skill names",
  description: "A reference to a skill that no longer exists breaks the route.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isToolchainRouter(fileName)) {
      return { pass: true, note: "Not the toolchain router guide, skipping" };
    }
    const issues = context.helpers.router.staleNames(String(code), context?.fileList);
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Point at an existing skill name.",
    };
  },
};
