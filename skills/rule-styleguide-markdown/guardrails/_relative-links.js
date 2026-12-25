/** Guardrail `md-relative-links`: repository links use relative paths. */

import { isMarkdownFile, visibleLines, withoutInlineCode } from "./_markdown.js";

const LINK = /!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/gu;
const REPO_URL = /^(?:https?:\/\/(?:github\.com|gitlab\.com)\/[^/]+\/[^/]+\/(?:-\/)?(?:blob|tree|raw)\/|https?:\/\/raw\.githubusercontent\.com\/)/iu;

export const mdRelativeLinks = {
  id: "md-relative-links",
  label: "Internal repository links use relative paths",
  description:
    "A link to another file in this repository uses its relative path. A blob, tree or raw URL on GitHub or GitLab breaks on a branch rename and hides the local file from link checks.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const text = withoutInlineCode(visibleLines(code).join("\n"));
    const detail = [];

    for (const match of text.matchAll(LINK)) {
      const url = match[1];

      if (REPO_URL.test(url)) {
        detail.push(`absolute repository link: ${url}`);
      }
    }

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Use a relative path for a file in this repository instead of an absolute GitHub/GitLab URL.",
    };
  },
};
