/** Guardrail `postgresql-jsonb-not-relational`: JSONB holds metadata, not collection rows. */

import { isSqlFile } from "./_data-postgresql-source.js";

const COLLECTION_JSONB = /\b(items|line_items|orders|entries|products|payments|history|records|children|rows)\s+JSONB\b/giu;

export const postgresqlJsonbNotRelational = {
  id: "postgresql-jsonb-not-relational",
  label: "JSONB is not a relational table",
  description:
    "A JSONB column that stores a multi-row collection hides rows from constraints, joins and indexes. Model the collection as a child table; keep JSONB for shape-shifting metadata.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(COLLECTION_JSONB)) {
      detail.push(`JSONB column "${match[1]}" models a multi-row collection; use a relational table instead`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Create a child table with a foreign key for multi-row data; reserve JSONB for metadata and shape-shifting attributes.",
    };
  },
};
