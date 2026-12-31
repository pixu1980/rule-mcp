/** Guardrail `review-severity-ladder`: Severity stays on the six accepted values. */

import { columnIndex, findingTables, isReviewFile } from "./_review-doc.js";

const ALLOWED = new Set(["high", "medium", "low", "blocking", "non-blocking", "question"]);

export const reviewSeverityLadder = {
  id: "review-severity-ladder",
  label: "Review severities use the one ladder",
  description:
    "A review document stores high, medium or low, and a comment may use the reviewer names blocking, non-blocking or question. A value outside the six has no meaning to the trio reader and no place on the ladder.",
  check: (code, context) => {
    if (!isReviewFile(context?.fileName)) {
      return { pass: true, note: "Not a review document, skipping" };
    }

    const tables = findingTables(String(code)).filter((table) => columnIndex(table, "Severity") !== -1);

    if (tables.length === 0) {
      return { pass: true, note: "No severity table, skipping" };
    }

    const detail = [];

    for (const table of tables) {
      const severityIndex = columnIndex(table, "Severity");

      for (const row of table.rows) {
        const raw = (row[severityIndex] ?? "").replaceAll(/[`*_]/gu, "").trim();
        const value = raw.toLowerCase();

        if (!ALLOWED.has(value)) {
          detail.push(`invalid severity: ${raw || "(empty)"}`);
        }
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use high, medium or low in a review document, or blocking, non-blocking or question in a comment.",
    };
  },
};
