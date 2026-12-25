/** Guardrail `md-heading-order`: heading levels increment by one at a time. */

import { isMarkdownFile, markdownHeadings } from "./_markdown.js";

export const mdHeadingOrder = {
  id: "md-heading-order",
  label: "Heading levels increment by one",
  description: "A skipped heading level breaks the document outline and screen-reader navigation; each heading goes at most one level deeper than the previous heading.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const headings = markdownHeadings(code);
    const detail = [];
    let previous = null;

    for (const heading of headings) {
      if (previous !== null && heading.level > previous + 1) {
        detail.push(`skipped heading level from h${previous} to h${heading.level} on line ${heading.line}`);
      }

      previous = heading.level;
    }

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Increment heading levels by one at a time; insert the missing level or restructure the section.",
    };
  },
};
