/** Guardrail `router-ai-floor-reachable`: AI children link the floor owner. */

export const routerAiFloorReachable = {
  id: "router-ai-floor-reachable",
  label: "AI children link the floor owner",
  description: "An AI child without a link to rule-ai-agent-architecture loses the rules it must follow.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    const child = /(?:^|\/)skills\/rule-ai-(?!agent-architecture\/)([a-z0-9-]+)\/SKILL\.md$/u.exec(fileName);
    if (!child) {
      return { pass: true, note: "Not an AI child skill, skipping" };
    }
    if (/\brule-ai-agent-architecture\b/u.test(String(code))) {
      return { pass: true, failCount: 0, detail: [] };
    }
    return {
      pass: false,
      failCount: 1,
      detail: [`AI child ${child[1]} does not link rule-ai-agent-architecture as the floor owner`],
      suggestion: "Link [rule-ai-agent-architecture](../rule-ai-agent-architecture/SKILL.md) as the floor owner.",
    };
  },
};
