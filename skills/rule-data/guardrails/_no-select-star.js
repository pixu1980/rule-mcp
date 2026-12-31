/** Guardrail `no-select-star`: generic query-builder code names its columns (raw SQL SELECT * stays with sql-no-select-star). */

import { isJsFile } from "./_data-source.js";

const STAR = /\.select\s*\(\s*["']\*["']\s*\)|["']?select["']?\s*:\s*["']\*["']/u;

export const dataNoSelectStar = {
  id: "no-select-star",
  label: "Query-builder code names its columns",
  description: "A star projection in generic query-builder code moves the whole row; name the columns. Raw SQL SELECT * is owned by sql-no-select-star.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a data code file, skipping" };
    }
    if (!STAR.test(String(code))) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["query builder selects a star projection instead of named columns (no-select-star)"],
      suggestion: "List the columns the caller needs in select(); raw SQL SELECT * is checked by sql-no-select-star.",
    };
  },
};
