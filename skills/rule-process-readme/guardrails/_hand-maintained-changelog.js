/** Guardrail `readme-no-hand-maintained-changelog`: a changelog section only points at the generated file. */

import { isReadmeFile } from "./_readme-doc.js";

const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/u;
const CHANGELOG_TITLE = /\b(?:changelog|release\s+notes|release\s+history|changes)\b/iu;
const VERSION = /\bv?\d+\.\d+(?:\.\d+)?\b/u;
const LIST_ITEM = /^\s*[-*+]\s+\S/mu;
const DELEGATED = /(?:CHANGELOG(?:\.md)?|rule-process-changelog|generated\s+from\s+the\s+commits)/iu;

function changelogSections(body) {
  const lines = String(body).split("\n");
  const sections = [];

  for (let index = 0; index < lines.length; index += 1) {
    const heading = HEADING.exec(lines[index]);

    if (!heading || !CHANGELOG_TITLE.test(heading[2])) {
      continue;
    }

    const level = heading[1].length;
    const section = [];

    for (let next = index + 1; next < lines.length; next += 1) {
      const nested = HEADING.exec(lines[next]);

      if (nested && nested[1].length <= level) {
        break;
      }

      section.push(lines[next]);
    }

    sections.push({ title: heading[2], body: section.join("\n").trim() });
  }

  return sections;
}

export const readmeNoHandMaintainedChangelog = {
  id: "readme-no-hand-maintained-changelog",
  label: "README links the generated changelog instead of maintaining one",
  description:
    "Release notes are generated from the commits by rule-process-changelog. A README may point at CHANGELOG.md, but it must not copy versions or release bullets into itself.",
  check: (code, context) => {
    if (!isReadmeFile(context?.fileName)) {
      return { pass: true, note: "Not a README, skipping" };
    }

    const detail = [];

    for (const section of changelogSections(code)) {
      if (section.body === "" || DELEGATED.test(section.body)) {
        continue;
      }

      if (VERSION.test(section.body) || LIST_ITEM.test(section.body)) {
        detail.push(`hand-maintained changelog section: ${section.title}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Remove the hand-maintained release notes and link CHANGELOG.md instead.",
    };
  },
};
