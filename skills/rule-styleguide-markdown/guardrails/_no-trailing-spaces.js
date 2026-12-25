/** Guardrail `md-no-trailing-spaces`: no trailing whitespace beyond a two-space hard break. */

import { isMarkdownFile, visibleLines } from "./_markdown.js";

export const mdNoTrailingSpaces = {
  id: "md-no-trailing-spaces",
  label: "No trailing whitespace outside an intentional hard break",
  description: "Trailing spaces are diff noise and fail lint; the only exception is exactly two spaces at the end of a non-empty line for a Markdown hard line break.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const detail = [];

    for (const [index, line] of visibleLines(code).entries()) {
      const match = /^(.*?)([ \t]+)$/u.exec(line);

      if (!match) {
        continue;
      }

      const [, content, trailing] = match;
      const hardBreak = trailing === "  " && content.trim() !== "";

      if (!hardBreak) {
        detail.push(`trailing whitespace on line ${index + 1}`);
      }
    }

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Remove trailing whitespace; use exactly two spaces only for an intentional hard line break or a backslash.",
    };
  },
};
