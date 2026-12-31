/** Guardrail `index-on-fk` (retained backlog): every foreign key has a supporting index. */

// Boundary: retained backlog id covering FK index checks across inline
// REFERENCES and table-level FOREIGN KEY; `postgresql-index-foreign-key` covers
// the inline CREATE TABLE REFERENCES form.

import { isSqlFile } from "./_data-postgresql-source.js";

const STATEMENT = /CREATE\s+TABLE[\s\S]*?;/giu;
const TABLE_FK = /\bFOREIGN\s+KEY\s*\(([^)]+)\)/giu;
const INLINE_FK = /\b([A-Za-z_][\w]*)\s+(?:BIGINT|INT|INTEGER|SMALLINT|UUID|TEXT|SERIAL|BIGSERIAL)\b[^\n,)]*\bREFERENCES\s+\w+/giu;
const INDEX_ON = /CREATE\s+(?:UNIQUE\s+)?INDEX[\s\S]*?\bON\s+\w+\s*\(([^)]+)\)/giu;

function indexColumns(text) {
  const indexed = new Set();
  for (const match of text.matchAll(INDEX_ON)) {
    for (const part of match[1].split(",")) {
      const col = part.trim().split(/\s+/u)[0]?.replaceAll(/[`"']/gu, "");
      if (col) indexed.add(col);
    }
  }
  return indexed;
}

function columns(text) {
  return text
    .split(",")
    .map((part) => part.trim().split(/\s+/u)[0]?.replaceAll(/[`"']/gu, ""))
    .filter(Boolean);
}

export const indexOnFk = {
  id: "index-on-fk",
  label: "Foreign keys have a supporting index",
  description: "Retained area backlog rule: every inline REFERENCES or table-level FOREIGN KEY needs a supporting index in the same migration, on the child side of the reference.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const indexed = indexColumns(text);
    const detail = [];
    for (const statement of text.matchAll(STATEMENT)) {
      for (const match of statement[0].matchAll(TABLE_FK)) {
        for (const col of columns(match[1])) {
          if (!indexed.has(col)) detail.push(`foreign key on (${col}) has no index in the same migration (index-on-fk)`);
        }
      }
      for (const match of statement[0].matchAll(INLINE_FK)) {
        if (!indexed.has(match[1])) detail.push(`inline foreign key on (${match[1]}) has no index in the same migration (index-on-fk)`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add a CREATE INDEX on the child foreign-key column(s) in the same migration.",
    };
  },
};
