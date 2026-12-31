/** Guardrail `changelog-header-generated`: a generated changelog opens with the generated preamble or a marker. */

const OPT_OUT = /<!--\s*changelog:\s*(?:hand-written|opt-out)\s*-->/iu;
const GENERATED_MARKER = /<!--\s*(?:changelog:\s*generated|generated(?:\s+from\s+commits)?)\s*-->/iu;
const CHANGELOG_FILE = /(?:^|\/)CHANGELOG\.md$/iu;

function isChangelog(code, context) {
  return CHANGELOG_FILE.test(String(context?.fileName ?? "")) || /^# Changelog\b/mu.test(String(code));
}

export const changelogHeaderGenerated = {
  id: "changelog-header-generated",
  label: "Generated changelog opens with the generated preamble",
  description:
    "A generated CHANGELOG.md starts with the preamble `scripts/build/changelog/index.mjs` writes. A hand-written changelog opts out explicitly with a marker instead of pretending to be generated.",
  check: (code, context) => {
    const body = String(code);

    if (!isChangelog(body, context)) {
      return { pass: true, note: "Not a CHANGELOG.md, skipping" };
    }

    if (OPT_OUT.test(body)) {
      return { pass: true, note: "Hand-written changelog opted out" };
    }

    const opening = body.split("\n").slice(0, 20).join("\n");

    if (/^# Changelog\s*$/mu.test(opening) && /Generated\s+from\s+the\s+commits\b/iu.test(opening) && /Edits\s+made\s+here\s+are\s+overwritten/iu.test(opening)) {
      return { pass: true, failCount: 0, detail: [] };
    }

    if (GENERATED_MARKER.test(opening)) {
      return { pass: true, note: "Generated marker present" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["missing generated preamble or generated marker"],
      suggestion: "Paste the generated preamble (pnpm changelog), add <!-- changelog: generated -->, or mark a hand-written file <!-- changelog: hand-written -->.",
    };
  },
};
