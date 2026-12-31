/** Guardrail `library-semver-language`: semver and deprecation words follow the release owner. */

const LIBRARY_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-library\/(?:SKILL\.md|references\/)/u;

const CONTRADICTIONS = [
  {
    pattern: /\bbreaking changes?\b[^,;.\n]{0,30}\b(?:minor|patch)\b/iu,
    reason: "breaking changes must bump major",
  },
  {
    pattern: /\b(?:new\s+)?features?\b[^,;.\n]{0,30}\b(?:major|patch)\b/iu,
    reason: "new features must bump minor",
  },
  {
    pattern: /\bfix(?:es)?\b[^,;.\n]{0,30}\b(?:major|minor)\b/iu,
    reason: "fixes must bump patch",
  },
  {
    pattern: /\bdeprecat\w*\b[^,;.\n]{0,40}\b(?:immediately|without notice|patch)\b/iu,
    reason: "deprecations need a migration path and removal at a major release",
  },
];

export const librarySemverLanguage = {
  id: "library-semver-language",
  label: "Semver and deprecation words match the release owner",
  description:
    "Semantic versioning maps breaking changes to major, features to minor and fixes to patch, and deprecations carry a migration path before removal. Wording that contradicts the release owner teaches the wrong release process.",
  check: (code, context) => {
    if (context?.fileName && !LIBRARY_DOCUMENT.test(String(context.fileName).replaceAll("\\", "/"))) {
      return { pass: true, note: "Not a library skill document, skipping" };
    }

    const detail = CONTRADICTIONS.filter(({ pattern }) => pattern.test(String(code))).map(
      ({ reason, pattern }) => `semver or deprecation wording disagrees with the release owner (${reason}): ${String(code).match(pattern)?.[0] ?? ""}`,
    );

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion:
        "Keep semantic versioning vocabulary aligned with rule-process-npm-release: breaking changes bump major, new features bump minor, fixes bump patch; deprecate before removal.",
    };
  },
};
