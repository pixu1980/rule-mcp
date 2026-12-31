/** Guardrail `query-limit`: a query returning rows carries a limit. */

import { isJsFile } from "./_data-source.js";

const QUERY = /\b(?:findMany|findAll|find)\s*\(/u;
const LIMIT = /\b(?:take|limit|first|pageSize)\s*:|(?:\.limit|setMaxResults)\s*\(/u;

export const dataQueryLimit = {
  id: "query-limit",
  label: "Queries returning rows carry a limit",
  description: "An unbounded query can return the whole table; cap the rows it returns.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a data code file, skipping" };
    }
    const text = String(code);
    if (!QUERY.test(text) || LIMIT.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["query has no limit or take bound (query-limit)"],
      suggestion: "Add take/limit to the query so it cannot scan the whole table.",
    };
  },
};
