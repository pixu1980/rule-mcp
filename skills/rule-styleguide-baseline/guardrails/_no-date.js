/** Guardrail `baseline-no-date`: a support claim names a state, never a month and year. */

import { isMarkdownFile, markdownSentences } from "./_markdown.js";

const MONTH = "(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)";
const MONTH_YEAR = new RegExp(String.raw`\b(?:${MONTH}\.?\s+(?:19|20)\d{2}|(?:19|20)\d{2}\s+${MONTH})\b`, "iu");
const SUPPORT_CLAIM =
  /\b(?:widely\s+available|newly\s+available|limited\s+availability)\b|\b(?:(?:is|are|was|were|has\s+been|have\s+been|be|been)\s+)?(?:supported|available|shipped|interoperable|compatible|works?)\s+(?:in|on|since|as\s+of|by)\b/iu;

export const baselineNoDate = {
  id: "baseline-no-date",
  label: "A support claim cites a Baseline state, not a month and year",
  description:
    "A date such as March 2023 is true once and silently wrong later. A support claim says widely available, newly available or limited availability, and the 2.5-year window does the calendar work for it.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const detail = [];

    for (const sentence of markdownSentences(code)) {
      if (MONTH_YEAR.test(sentence) && SUPPORT_CLAIM.test(sentence)) {
        detail.push(`support claim cites a date: ${sentence}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Replace the date with the current Baseline state (widely available, newly available or limited availability).",
    };
  },
};
