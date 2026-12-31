/** Guardrail `mysql-index-foreign-key`: foreign keys have an index in the same migration. */

import { isSqlFile } from "./_data-mysql-source.js";

const CREATE = /CREATE\s+TABLE[\s\S]*?;/giu;
const FOREIGN = /\bFOREIGN\s+KEY\s*\(([^)]+)\)/giu;
const INDEX = /(?:PRIMARY\s+KEY|UNIQUE\s+KEY|UNIQUE\s+INDEX|KEY|INDEX)\s*(?:[A-Za-z0-9_$]+)?\s*\(([^)]+)\)/giu;

function columns(text) {
  return text
    .split(",")
    .map((part) => part.trim().split(/\s+/u)[0]?.replaceAll(/[`"']/gu, ""))
    .filter(Boolean);
}

export const mysqlIndexForeignKey = {
  id: "mysql-index-foreign-key",
  label: "Foreign keys have an explicit index",
  description: "Keep a named index whose leading column backs every foreign key in the same migration, so schema intent is explicit and the query planner is not guessing.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const statement of text.matchAll(CREATE)) {
      const sql = statement[0];
      const withoutForeign = sql.replaceAll(/\bFOREIGN\s+KEY\s*\([^)]*\)/giu, "FOREIGN_FK");
      const indexed = new Set();
      for (const index of withoutForeign.matchAll(INDEX)) {
        for (const col of columns(index[1])) indexed.add(col);
      }
      for (const fk of sql.matchAll(FOREIGN)) {
        for (const col of columns(fk[1])) {
          if (!indexed.has(col)) {
            detail.push(`foreign key on (${col}) has no index in the same migration`);
          }
        }
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add a named KEY or INDEX on the foreign-key column(s) in the same CREATE or ALTER migration.",
    };
  },
};
