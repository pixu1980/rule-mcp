/** Guardrail `changelog-omitted-types-stated`: a generated changelog says which commit types it omits. */

const OPT_OUT = /<!--\s*changelog:\s*(?:hand-written|opt-out)\s*-->/iu;
const CHANGELOG_FILE = /(?:^|\/)CHANGELOG\.md$/iu;
const OMITTED = ["chore", "ci", "build", "test", "style"];

export const changelogOmittedTypesStated = {
  id: "changelog-omitted-types-stated",
  label: "Generated changelog names the omitted commit types",
  description:
    "A generated changelog drops chore, ci, build, test and style commits on purpose; the file states which types are left out so a reader is not left wondering where a commit went.",
  check: (code, context) => {
    const body = String(code);

    if (!CHANGELOG_FILE.test(String(context?.fileName ?? "")) && !/^# Changelog\b/mu.test(body)) {
      return { pass: true, note: "Not a CHANGELOG.md, skipping" };
    }

    if (OPT_OUT.test(body)) {
      return { pass: true, note: "Hand-written changelog opted out" };
    }

    const missing = OMITTED.filter((type) => !new RegExp(`\\b${type}\\b`, "iu").test(body));

    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((type) => `omitted type not named: ${type}`),
      suggestion: "Name the omitted commit types (chore, ci, build, test, style) in the changelog preamble.",
    };
  },
};
