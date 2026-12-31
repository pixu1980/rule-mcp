/** Guardrail `router-quick-selection`: Quick Selection matches table rows and does not reach meta rows twice. */

const TABLE_LINK = /\]\(\.\.\/(rule-(?:frontend|meta)-[a-z0-9-]+)\/SKILL\.md\)/gu;
const QUICK_SKILL = /\brule-(?:frontend|meta)-[a-z0-9-]+\b/gu;

export const frontendRouterQuickSelection = {
  id: "router-quick-selection",
  label: "Quick Selection rows agree and meta rows are not reachable twice",
  description: "Quick Selection must reach every frontend table row, and meta-framework rows belong to rule-meta instead of being reachable twice here.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-frontend")) {
      return { pass: true, note: "Not the frontend router guide, skipping" };
    }
    const text = String(code);
    const quick = /^## Quick Selection(?: Guide)?\s*$/mu.exec(text);
    if (!quick) return { pass: true, note: "No Quick Selection section, skipping" };
    const tableSkills = new Set([...text.matchAll(TABLE_LINK)].map((match) => match[1]));
    const quickSkills = new Set([...text.slice(quick.index).matchAll(QUICK_SKILL)].map((match) => match[0]));
    const detail = [];
    for (const skill of tableSkills) {
      if (!skill.startsWith("rule-frontend-")) continue;
      if (!quickSkills.has(skill)) detail.push(`table row ${skill} cannot be reached from Quick Selection`);
    }
    for (const skill of quickSkills) {
      if (skill.startsWith("rule-meta-")) detail.push(`Quick Selection line ${skill} is owned by rule-meta and reachable twice`);
      else if (skill.startsWith("rule-frontend-") && !tableSkills.has(skill)) detail.push(`Quick Selection line ${skill} has no table row`);
    }
    if (detail.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Keep Quick Selection aligned with frontend rows and point at rule-meta for meta-frameworks.",
    };
  },
};
