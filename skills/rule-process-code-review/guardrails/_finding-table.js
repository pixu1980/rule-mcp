/** Guardrail `review-finding-table`: every findings table has the five columns and a summary per row. */

import { REVIEW_COLUMNS, columnIndex, findingTables, isReviewFile } from "./_review-doc.js";

export const reviewFindingTable = {
  id: "review-finding-table",
  label: "Review findings table keeps all five columns and a summary in every row",
  description:
    "A persona review lives in docs/reviews/<role>.md as a findings table with Finding, Severity, Status, Evidence and Summary. A missing column or an empty summary breaks the trio reader and any plan derived from it.",
  check: (code, context) => {
    if (!isReviewFile(context?.fileName)) {
      return { pass: true, note: "Not a review document, skipping" };
    }

    const tables = findingTables(String(code));

    if (tables.length === 0) {
      return { pass: true, note: "No findings table, skipping" };
    }

    const detail = [];

    for (const table of tables) {
      const missing = REVIEW_COLUMNS.filter((column) => columnIndex(table, column) === -1);

      if (missing.length > 0) {
        detail.push(`findings table missing column: ${missing.join(", ")}`);
      }

      const summaryIndex = columnIndex(table, "Summary");

      if (summaryIndex === -1) {
        continue;
      }

      for (const [index, row] of table.rows.entries()) {
        if ((row[summaryIndex] ?? "").trim() === "") {
          detail.push(`row ${index + 1} has an empty summary`);
        }
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Restore the Finding, Severity, Status, Evidence and Summary columns and fill every summary cell.",
    };
  },
};
