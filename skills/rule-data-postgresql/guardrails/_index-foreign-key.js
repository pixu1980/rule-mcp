/** Guardrail `postgresql-index-foreign-key`: inline REFERENCES columns have an index. */

// Boundary: this rule covers the CREATE TABLE inline column REFERENCES form;
// the retained backlog id `index-on-fk` covers inline and table-level forms.

import { isSqlFile } from "./_data-postgresql-source.js";

const CREATE = /CREATE\s+TABLE[\s\S]*?;/giu;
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

export const postgresqlIndexForeignKey = {
  id: "postgresql-index-foreign-key",
  label: "Inline foreign keys have an index",
  description: "PostgreSQL does not automatically index the referencing side of a foreign key. Add a child-side index in the same migration as the inline REFERENCES column.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const indexed = indexColumns(text);
    const detail = [];
    for (const statement of text.matchAll(CREATE)) {
      for (const match of statement[0].matchAll(INLINE_FK)) {
        if (!indexed.has(match[1])) {
          detail.push(`inline REFERENCES foreign key on (${match[1]}) has no index in the same migration`);
        }
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Create a child-side index on the referenced column in the same migration (CREATE INDEX ... ON child (fk_col)).",
    };
  },
};
