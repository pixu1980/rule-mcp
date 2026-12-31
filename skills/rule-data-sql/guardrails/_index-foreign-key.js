/** Guardrail `sql-index-foreign-key`: every foreign key has an index behind it. */

import { isSqlFile } from "./_data-sql-source.js";

const TABLE = /CREATE\s+TABLE\s+(\w+)\s*\(([\s\S]*?)\)\s*;/giu;
const INLINE_REF = /([a-z_]\w*)\s+[^,]+?\bREFERENCES\s+\w+\s*\(/giu;
const COMPOSITE_REF = /FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+\w+/giu;

function hasIndex(code, table, column) {
  const re = new RegExp(`CREATE\\s+INDEX\\s+\\S+\\s+ON\\s+${table}\\s*\\(\\s*${column}\\b`, "iu");
  return re.test(code);
}

export const sqlIndexForeignKey = {
  id: "sql-index-foreign-key",
  label: "Every foreign key has an index behind it",
  description: "A foreign key with no index scans the child table on parent deletes and joins. Add an index whose leading column is the referencing column.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(TABLE)) {
      const table = match[1];
      const body = match[2];
      const columns = [...body.matchAll(INLINE_REF)].map((m) => m[1]);
      for (const composite of body.matchAll(COMPOSITE_REF)) {
        columns.push(...composite[1].split(",").map((part) => part.trim()));
      }
      for (const column of columns) {
        if (column && !hasIndex(text, table, column)) {
          detail.push(`foreign key ${table}.${column} has no supporting index`);
        }
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add CREATE INDEX on the referencing table with the foreign-key column as its leading column.",
    };
  },
};
