/** Guardrail `desktop-no-stale-skill-id`: every rule skill id names an existing skill directory. */

const SKILL_ID = /\brule-[a-z0-9]+(?:-[a-z0-9]+)*\b/gu;
const PRODUCT_ID = "rule-mcp";
const NON_SKILL_IDS = new Set([
  "rule-adr",
  "rule-area",
  "rule-check",
  "rule-compress",
  "rule-export",
  "rule-fix",
  "rule-git",
  "rule-handoff",
  "rule-handon",
  "rule-id",
  "rule-init",
  "rule-keep",
  "rule-lead",
  "rule-next",
  "rule-persona",
  "rule-planning",
  "rule-sidecar",
  "rule-state",
  "rule-stats",
  "rule-team",
  "rule-update",
  "rule-usage",
]);

function isNonSkillId(id) {
  return id === PRODUCT_ID || id.startsWith(`${PRODUCT_ID}-`) || NON_SKILL_IDS.has(id) || id.startsWith("rule-persona-");
}

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

export const desktopNoStaleSkillId = {
  id: "desktop-no-stale-skill-id",
  label: "No stale skill ids",
  description:
    "A rule skill id mentioned in the desktop skill must have a matching skill directory. A removed or never-created id sends the reader to a skill that cannot be loaded.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    const normalized = files.map(normalize);
    const ids = [...new Set([...String(code).matchAll(SKILL_ID)].map((match) => match[0]))].filter((id) => !isNonSkillId(id));
    const detail = [];

    for (const id of ids) {
      const exists = normalized.some((file) => file === id || file.startsWith(`${id}/`) || file === `skills/${id}` || file.startsWith(`skills/${id}/`));

      if (!exists) {
        detail.push(`stale skill id: ${id} has no skill directory`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point to an existing skill directory or remove the stale id.",
    };
  },
};
