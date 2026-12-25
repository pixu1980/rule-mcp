/** Guardrail `library-changelog-generated`: CHANGELOG.md is generated, never hand-written. */

const LIBRARY_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-library\/(?:SKILL\.md|references\/)/u;
const HAND_CHANGELOG = [
  /^(?:#{1,6}\s+)?changelog\s+format\b/imu,
  /\b(?:update|write|edit|maintain|format)\s+`?CHANGELOG\.md`?\s+(?:by hand|manually)\b/iu,
  /\b(?:by hand|hand[- ]written|manually)\b[^\n]*\bCHANGELOG\.md\b/iu,
  /\bCHANGELOG\.md\b[^\n]*\b(?:by hand|hand[- ]written|manually)\b/iu,
];

export const libraryChangelogGenerated = {
  id: "library-changelog-generated",
  label: "CHANGELOG.md is generated, not hand-written",
  description:
    "Rule-process-changelog generates CHANGELOG.md at the release tag from commits, never by hand and never through the formatter. Hand-written instructions contradict that owner.",
  check: (code, context) => {
    if (context?.fileName && !LIBRARY_DOCUMENT.test(String(context.fileName).replaceAll("\\", "/"))) {
      return { pass: true, note: "Not a library skill document, skipping" };
    }

    const lines = String(code).split("\n");
    const detail = [];

    for (const [index, line] of lines.entries()) {
      if (HAND_CHANGELOG.some((pattern) => pattern.test(line) || pattern.test(String(code)))) {
        detail.push(`hand-written changelog instruction on line ${index + 1}: ${line.trim()}`);
        break;
      }
    }

    if (detail.length === 0) {
      return { pass: true, note: "CHANGELOG.md is delegated to its owner" };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Remove the hand-written changelog instructions and link rule-process-changelog, which generates the file at the release tag.",
    };
  },
};
