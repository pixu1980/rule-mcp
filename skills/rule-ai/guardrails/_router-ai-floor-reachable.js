/** Guardrail `router-ai-floor-reachable`: AI children link the floor owner. */

export const routerAiFloorReachable = {
  id: "router-ai-floor-reachable",
  label: "AI children link the floor owner",
  description: "An AI child without a link to rule-ai-agent-architecture loses the rules it must follow.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    const issues = context?.helpers?.router?.floorUnlinked(String(code), fileName);
    if (issues === null || issues === undefined) return { pass: true, note: "Not an AI child skill, skipping" };
    if (issues.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: issues.length,
      detail: issues,
      suggestion: "Link [rule-ai-agent-architecture](../rule-ai-agent-architecture/SKILL.md) as the floor owner.",
    };
  },
};
