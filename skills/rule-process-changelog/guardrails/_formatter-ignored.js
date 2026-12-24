/** Guardrail `changelog-formatter-ignored`: a configured formatter leaves CHANGELOG.md alone. */

const PRETTIER_IGNORE = /(?:^|\/)\.prettierignore$/u;
const PRETTIER_CONFIG = /(?:^|\/)(?:\.prettierrc(?:\.[^/]+)?|prettier\.config\.[cm]?[jt]s)$/u;
const BIOME_CONFIG = /(?:^|\/)biome\.jsonc?$/u;
const FORMATTER_FILE = /(?:^|\/)(?:\.prettierrc(?:\.[^/]+)?|prettier\.config\.[cm]?[jt]s|biome\.jsonc?)$/u;
const IGNORES_CHANGELOG = /^(?:\*\*\/)?(?:CHANGELOG\.md|\*\.md|\*\*\/\*\.md)$/iu;
const UNIGNORES_CHANGELOG = /^!(?:\*\*\/)?(?:CHANGELOG\.md|\*\.md|\*\*\/\*\.md)$/iu;

function prettierIgnores(body) {
  let ignored = false;

  for (const raw of body.split("\n")) {
    const line = raw.trim();

    if (line === "" || line.startsWith("#")) {
      continue;
    }

    if (IGNORES_CHANGELOG.test(line)) {
      ignored = true;
    } else if (UNIGNORES_CHANGELOG.test(line)) {
      ignored = false;
    }
  }

  return ignored;
}

function biomeDecision(body) {
  let parsed;

  try {
    const stripped = body
      .replace(/\/\*[\s\S]*?\*\//gu, "")
      .replace(/\/\/[^\n]*/gu, "")
      .replace(/,\s*([}\]])/gu, "$1");

    parsed = JSON.parse(stripped);
  } catch {
    return null;
  }

  if (parsed.formatter?.enabled === false) {
    return true;
  }

  const includes = parsed.files?.includes;

  return Array.isArray(includes) && includes.some((entry) => typeof entry === "string" && /^!(?:\*\*\/)?(?:CHANGELOG\.md|\*\.md|\*\*\/\*\.md)$/iu.test(entry));
}

export const changelogFormatterIgnored = {
  id: "changelog-formatter-ignored",
  label: "Configured formatter ignores the generated changelog",
  description:
    "A formatter that rewrites generated CHANGELOG.md makes the next generation a diff and breaks byte-identity checks. Prettier ignores it through .prettierignore, Biome through files.includes or a disabled formatter; a project with no formatter configured is exempt.",
  check: (code, context) => {
    const body = String(code);
    const name = String(context?.fileName ?? "");
    const files = context?.fileList;

    if (Array.isArray(files) && !files.some((file) => FORMATTER_FILE.test(file))) {
      return { pass: true, note: "No formatter configured, skipping" };
    }

    if (PRETTIER_IGNORE.test(name)) {
      return {
        pass: prettierIgnores(body),
        failCount: prettierIgnores(body) ? 0 : 1,
        detail: prettierIgnores(body) ? [] : ["CHANGELOG.md is not in .prettierignore"],
        suggestion: "Add CHANGELOG.md to .prettierignore beside the other generated files.",
      };
    }

    if (BIOME_CONFIG.test(name)) {
      const decision = biomeDecision(body);

      if (decision === null) {
        return { pass: true, note: "Unparseable biome config, skipping" };
      }

      return {
        pass: decision,
        failCount: decision ? 0 : 1,
        detail: decision ? [] : ["biome formatter would format CHANGELOG.md"],
        suggestion: 'Add "!**/CHANGELOG.md" to files.includes in biome.json, or disable the formatter.',
      };
    }

    if (PRETTIER_CONFIG.test(name)) {
      return { pass: true, note: "Prettier ignore patterns live in .prettierignore, not the config" };
    }

    return { pass: true, note: "No formatter configured, skipping" };
  },
};
