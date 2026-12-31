/** Guardrail `md-final-newline`: a Markdown file ends with a newline. */

import { isMarkdownFile } from "./_markdown.js";

export const mdFinalNewline = {
  id: "md-final-newline",
  label: "Markdown file ends with a newline",
  description: "A missing final newline shows a no-newline marker in diffs and merges two files when concatenated; end the file with one newline.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const text = String(code);

    if (text === "" || text.endsWith("\n")) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["file has no final newline"],
      suggestion: "End the Markdown file with a newline.",
    };
  },
};
