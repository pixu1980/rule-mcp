/** Guardrail `mongodb-index-matches-query`: every query filter is a prefix of an index. */

import { isJsFile, methodKeys } from "./_data-mongodb-source.js";

function isPrefix(keys, index) {
  return keys.every((key, position) => index[position] === key);
}

export const mongodbIndexMatchesQuery = {
  id: "mongodb-index-matches-query",
  label: "Indexes match query filters",
  description: "A query filter must be a prefix of an existing compound index, in the same key order, or MongoDB scans the collection or only uses a partial suffix.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a MongoDB script, skipping" };
    }
    const text = String(code);
    const queries = methodKeys(text, /\.find(?:One)?\s*\(/gu).filter((keys) => keys.length > 0);
    if (queries.length === 0) return { pass: true, failCount: 0, detail: [] };
    const indexes = methodKeys(text, /\.createIndex\s*\(/gu).filter((keys) => keys.length > 0);
    const detail = [];
    for (const keys of queries) {
      if (!indexes.some((index) => isPrefix(keys, index))) {
        detail.push(`query filter (${keys.join(", ")}) is not a prefix of any index; add or reorder the index`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Declare a compound index whose leading keys match the query filter fields in order.",
    };
  },
};
