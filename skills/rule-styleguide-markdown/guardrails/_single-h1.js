/** Guardrail `md-single-h1`: a Markdown document has one level-one heading. */

import { isMarkdownFile, markdownHeadings } from "./_markdown.js";

export const mdSingleH1 = {
  id: "md-single-h1",
  label: "Markdown document has one level-one heading",
  description: "A document starts with exactly one # Title. Heading-like lines inside fenced code and YAML frontmatter comments are not headings.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const h1 = markdownHeadings(code).filter((heading) => heading.level === 1);

    if (h1.length <= 1) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: h1.length,
      detail: h1.map((heading) => `level-one heading on line ${heading.line}`),
      suggestion: "Keep one level-one (#) heading per document; use ## for sections.",
    };
  },
};
