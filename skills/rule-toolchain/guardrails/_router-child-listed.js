/** Guardrail `router-child-listed`: A skill under the area with no row in the router is a child the router cannot reach. */

import { isToolchainRouter } from "./_toolchain-source.js";

export const toolchainRouterChildListed = {
  id: "router-child-listed",
  label: "Every child skill has a route row",
  description: "A skill under the area with no row in the router is a child the router cannot reach.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isToolchainRouter(fileName)) {
      return { pass: true, note: "Not the toolchain router guide, skipping" };
    }
    const issues = context.helpers.router.unlistedChildren(String(code), "rule-toolchain", context?.fileList);
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Add a route row for every skill under the area.",
    };
  },
};
