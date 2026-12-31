/** Guardrail `changelog-entry-shape`: entries under a release heading use the generated form. */

const OPT_OUT = /<!--\s*changelog:\s*(?:hand-written|opt-out)\s*-->/iu;
const CHANGELOG_FILE = /(?:^|\/)CHANGELOG\.md$/iu;
const ENTRY = /^- (?:\*\*BREAKING\*\* )?\*\*[^*]+\*\*: .+ \(`[0-9a-f]{7,40}`\)$/u;

export const changelogEntryShape = {
  id: "changelog-entry-shape",
  label: "Changelog entries use the generated form",
  description:
    "Every entry line under a release heading is `- **scope**: subject (`hash`)` or its `**BREAKING**` form. Free prose under a release heading means somebody hand-wrote over the generated file.",
  check: (code, context) => {
    const body = String(code);

    if (!CHANGELOG_FILE.test(String(context?.fileName ?? "")) && !/^# Changelog\b/mu.test(body)) {
      return { pass: true, note: "Not a CHANGELOG.md, skipping" };
    }

    if (OPT_OUT.test(body)) {
      return { pass: true, note: "Hand-written changelog opted out" };
    }

    const offenders = [];
    let inRelease = false;

    for (const line of body.split("\n")) {
      if (/^#\s/u.test(line)) {
        inRelease = false;
        continue;
      }

      if (/^##\s/u.test(line)) {
        inRelease = true;
        continue;
      }

      const trimmed = line.trim();

      if (inRelease && trimmed.startsWith("- ") && !ENTRY.test(trimmed)) {
        offenders.push(trimmed);
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Regenerate with pnpm changelog, or mark a hand-written file <!-- changelog: hand-written -->.",
    };
  },
};
