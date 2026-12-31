/** Guardrail `router-quick-selection`: table rows and Quick Selection lines agree. */

const TABLE_LINK = /\]\(\.\.\/(rule-devops-[a-z0-9-]+)\/SKILL\.md\)/gu;
const QUICK_SKILL = /\brule-devops-[a-z0-9-]+\b/gu;

export const devopsRouterQuickSelection = {
  id: "router-quick-selection",
  label: "Quick Selection lines and table rows agree",
  description: "A table row the Quick Selection cannot reach, or a Quick Selection line with no table row, is a route a reader cannot trust.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-devops")) {
      return { pass: true, note: "Not the devops router guide, skipping" };
    }
    const text = String(code);
    const quick = /^## Quick Selection(?: Guide)?\s*$/mu.exec(text);
    if (!quick) return { pass: true, note: "No Quick Selection section, skipping" };
    const tableSkills = new Set([...text.matchAll(TABLE_LINK)].map((match) => match[1]));
    const quickSkills = new Set([...text.slice(quick.index).matchAll(QUICK_SKILL)].map((match) => match[0]));
    const detail = [];
    for (const skill of tableSkills) {
      if (!quickSkills.has(skill)) detail.push(`table row ${skill} cannot be reached from Quick Selection`);
    }
    for (const skill of quickSkills) {
      if (!tableSkills.has(skill)) detail.push(`Quick Selection line ${skill} has no table row`);
    }
    if (detail.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Generate the table and Quick Selection from one source; keep every row and line in sync.",
    };
  },
};
