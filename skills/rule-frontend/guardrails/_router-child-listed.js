/** Guardrail `router-child-listed`: A skill under the area with no row in the router is a child the router cannot reach. */

export const frontendRouterChildListed = {
  id: "router-child-listed",
  label: "Every child skill has a route row",
  description: "A skill under the area with no row in the router is a child the router cannot reach.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-frontend")) {
      return { pass: true, note: "Not the frontend router guide, skipping" };
    }
    const issues = context.helpers.router.unlistedChildren(String(code), "rule-frontend", context?.fileList);
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Add a route row for every skill under the area.",
    };
  },
};
