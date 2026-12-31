/** Guardrail `desktop-no-ghost-plugin`: a plugin path resolves to a real skill or folder. */

const PLUGIN_PATH = /\brule-[a-z0-9-]+\/[a-z0-9-]+\b/gu;
const SKILL_ROOT = "skills/";

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

export const desktopNoGhostPlugin = {
  id: "desktop-no-ghost-plugin",
  label: "No ghost desktop plugin paths",
  description:
    "A plugin path such as rule-platform-desktop/electron must resolve to a real skill directory or a folder inside the skill. A path naming no directory misleads readers into looking for a skill that does not exist.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    const normalized = files.map(normalize);
    const paths = [...new Set([...String(code).matchAll(PLUGIN_PATH)].map((match) => match[0]))];
    const detail = [];

    for (const path of paths) {
      const exists = normalized.some((file) => file === path || file.startsWith(`${path}/`) || file === `${SKILL_ROOT}${path}` || file.startsWith(`${SKILL_ROOT}${path}/`));

      if (!exists) {
        detail.push(`ghost plugin path: ${path} names no existing skill or directory`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point the plugin path at a real skill directory (for example rule-toolchain-electron) or remove it.",
    };
  },
};
