/** Guardrail `sql-no-select-star`: application SQL names its columns, not SELECT *. */

import { isSqlFile } from "./_data-sql-source.js";

const SELECT_STAR = /\bSELECT\s+\*\s+FROM\b/giu;

export const sqlNoSelectStar = {
  id: "sql-no-select-star",
  label: "No SELECT * in application code",
  description: "SELECT * couples a query to every column and breaks on schema drift. Name the columns application code actually uses; an ad-hoc query may still use *.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const matches = [...String(code).matchAll(SELECT_STAR)];
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map(() => "SELECT * in application query; name the columns"),
      suggestion: "Replace SELECT * with the explicit column list the query needs.",
    };
  },
};
