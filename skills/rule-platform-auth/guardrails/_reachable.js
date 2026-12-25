/** Guardrail `auth-reachable`: an area router table lists every child skill. */

const ROUTER_FILE = /(?:^|\/)skills\/(rule-[a-z0-9]+(?:-[a-z0-9]+)*)\/SKILL\.md$/u;

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

export const authReachable = {
  id: "auth-reachable",
  label: "Auth skill is reachable from its area router",
  description: "A skill that no area router table lists has no door: the reader cannot reach it from the platform index. The router table must link every child skill directory.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    const match = ROUTER_FILE.exec(normalize(context?.fileName ?? ""));

    if (!match) {
      return { pass: true, note: "Not an area router, skipping" };
    }

    const area = match[1];

    if (area.split("-").length !== 2) {
      return { pass: true, note: "Not an area router, skipping" };
    }

    const childPattern = new RegExp(`(?:^|/)skills/(${area}-[a-z0-9-]+)/SKILL\\.md$`, "u");
    const children = [
      ...new Set(
        files
          .map(normalize)
          .map((file) => childPattern.exec(file)?.[1] ?? null)
          .filter(Boolean),
      ),
    ];

    if (children.length === 0) {
      return { pass: true, note: "No child skills in this area, skipping" };
    }

    const missing = children.filter((child) => !String(code).includes(`../${child}/SKILL.md`));

    if (missing.length === 0) {
      return { pass: true, note: `All ${children.length} child skills are listed` };
    }

    return {
      pass: false,
      failCount: missing.length,
      detail: missing.map((child) => `skill ${child} is not reachable from the ${area} router table`),
      suggestion: `Add a table row linking ../<child>/SKILL.md for every child of ${area}.`,
    };
  },
};
