/** Guardrail `md-fence-language`: every fenced code block names a language. */

import { isMarkdownFile, scanMarkdown } from "./_markdown.js";

export const mdFenceLanguage = {
  id: "md-fence-language",
  label: "Fenced code blocks name their language",
  description:
    "A fence without an info string renders without syntax highlighting and hides the example's language; put js, css, bash, md, json or another language after the opening fence.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const empty = scanMarkdown(code).fences.filter((fence) => fence.info === "");

    if (empty.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: empty.length,
      detail: empty.map((fence) => `fence on line ${fence.line} has no language`),
      suggestion: "Specify a language after the opening fence, for example ```js for a JavaScript block.",
    };
  },
};
