/** Guardrail `router-no-stale-package`: A dependency named in a skill or detector rule that the catalog does not ship cannot be installed.. */

export const routerNoStalePackage = {
  id: "router-no-stale-package",
  label: "No unshipped package dependency",
  description: "A dependency named in a skill or detector rule that the catalog does not ship cannot be installed..",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    const file = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isSkillMarkdown(file) && !/\.(?:js|mjs)$/u.test(file)) return { pass: true, note: "Not a skill or detector file, skipping" };
    const issues = context.helpers.router.stalePackages(String(code));
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Name the shipped rule-mcp package or remove the stale dependency.",
    };
  },
};
