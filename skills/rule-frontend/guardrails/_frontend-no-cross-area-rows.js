/** Guardrail `frontend-no-cross-area-rows`: rows stay in the frontend area; meta rows point at rule-meta. */

const TABLE_ROW = /^\s*\|.*\[([^\]]+)\]\((\.\.\/(rule-[a-z0-9-]+)\/SKILL\.md)\)/u;

export const frontendNoCrossAreaRows = {
  id: "frontend-no-cross-area-rows",
  label: "Rows stay in the frontend area",
  description: "Meta-framework rows belong to rule-meta; the frontend router points at rule-meta instead of carrying a second table.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-frontend")) {
      return { pass: true, note: "Not the frontend router guide, skipping" };
    }
    const cross = [];
    for (const line of String(code).replaceAll("\r\n", "\n").split("\n")) {
      const match = TABLE_ROW.exec(line);
      if (!match) continue;
      const skill = match[3];
      if (skill === "rule-frontend" || skill.startsWith("rule-frontend-")) continue;
      cross.push(`cross-area row for ${skill} belongs to another area (rule-meta)`);
    }
    if (cross.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: cross.length,
      detail: [...new Set(cross)],
      suggestion: "Replace the cross-area rows with one pointer line to rule-meta.",
    };
  },
};
