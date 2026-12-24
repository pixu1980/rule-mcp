/** Guardrail `baseline-vague`: a blanket support claim names a state or browser set. */

import { BASELINE_BLANKET_PHRASES } from "./_baseline-data.js";
import { isMarkdownFile, markdownSentences } from "./_markdown.js";

const ALLOWED = /\b(?:widely\s+available|newly\s+available|limited\s+availability|Chrome|Edge|Firefox|Safari|Baseline\s+browser(?:s)?)\b/iu;

export const baselineVague = {
  id: "baseline-vague",
  label: "A support claim names a state or a browser set",
  description: "A blanket claim such as works everywhere or available in all browsers names neither a Baseline state nor the browser set, so nobody can check it.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const detail = [];

    for (const sentence of markdownSentences(code)) {
      if (BASELINE_BLANKET_PHRASES.some((pattern) => pattern.test(sentence)) && !ALLOWED.test(sentence)) {
        detail.push(`blanket support claim with no state or browser set: ${sentence}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Name the Baseline state, or the browser set (Chrome, Edge, Firefox and Safari), in the same sentence.",
    };
  },
};
