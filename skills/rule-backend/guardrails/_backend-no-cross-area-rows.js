/** Guardrail `backend-no-cross-area-rows`: route rows stay in the backend area. */

const TABLE_ROW = /^\s*\|.*\[([^\]]+)\]\((\.\.\/(rule-[a-z0-9-]+)\/SKILL\.md)\)/u;

export const backendNoCrossAreaRows = {
  id: "backend-no-cross-area-rows",
  label: "Route rows stay in the backend area",
  description: "A route row for a skill another area owns duplicates that area's table and drifts; point at the owning umbrella instead.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-backend")) {
      return { pass: true, note: "Not the backend router guide, skipping" };
    }
    const cross = [];
    for (const line of String(code).replaceAll("\r\n", "\n").split("\n")) {
      const match = TABLE_ROW.exec(line);
      if (!match) continue;
      const skill = match[3];
      if (skill === "rule-backend" || skill.startsWith("rule-backend-")) continue;
      cross.push(`route row for ${skill} belongs to another area`);
    }
    if (cross.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: cross.length,
      detail: [...new Set(cross)],
      suggestion: "Remove the cross-area row and point at the owning area umbrella instead.",
    };
  },
};
