/** Guardrail `library-semver-language`: semver and deprecation words follow the release owner. */

const LIBRARY_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-library\/(?:SKILL\.md|references\/)/u;

function contradicts(clause) {
  if (/\bbreaking changes?\b/iu.test(clause) && /\b(?:minor|patch)\b/iu.test(clause)) {
    return "breaking changes must bump major";
  }

  if (/\b(?:new\s+)?features?\b/iu.test(clause) && /\b(?:major|patch)\b/iu.test(clause)) {
    return "new features must bump minor";
  }

  if (/\bfix(?:es)?\b/iu.test(clause) && /\b(?:major|minor)\b/iu.test(clause)) {
    return "fixes must bump patch";
  }

  if (/\bdeprecat\w*\b/iu.test(clause) && /\b(?:immediately|without notice|patch)\b/iu.test(clause)) {
    return "deprecations need a migration path and removal at a major release";
  }

  return "";
}

export const librarySemverLanguage = {
  id: "library-semver-language",
  label: "Semver and deprecation words match the release owner",
  description:
    "Semantic versioning maps breaking changes to major, features to minor and fixes to patch, and deprecations carry a migration path before removal. Wording that contradicts the release owner teaches the wrong release process.",
  check: (code, context) => {
    if (context?.fileName && !LIBRARY_DOCUMENT.test(String(context.fileName).replaceAll("\\", "/"))) {
      return { pass: true, note: "Not a library skill document, skipping" };
    }

    const detail = String(code)
      .split(/[.;\n]/u)
      .map((clause) => clause.trim())
      .filter(Boolean)
      .map((clause) => ({ clause, reason: contradicts(clause) }))
      .filter(({ reason }) => reason)
      .map(({ clause, reason }) => `semver or deprecation wording disagrees with the release owner (${reason}): ${clause}`);

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion:
        "Keep semantic versioning vocabulary aligned with rule-process-npm-release: breaking changes bump major, new features bump minor, fixes bump patch; deprecate before removal.",
    };
  },
};
