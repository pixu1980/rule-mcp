/** Guardrail `idb-compound-index`: multi-key queries have a compound index behind them. */

import { isJsFile } from "./_data-indexed-db-source.js";

const MULTI_KEY_QUERY = /IDBKeyRange\.(?:bound|only)\s*\(\s*\[|(?:openCursor|getAll|get)\s*\(\s*\[/gu;
const COMPOUND_INDEX = /createIndex\s*\(\s*["'`][^"'`]+["'`]\s*,\s*\[/u;

export const idbCompoundIndex = {
  id: "idb-compound-index",
  label: "Multi-key queries have a compound index",
  description:
    "A multi-key range query without a compound index falls back to scanning a store or one key prefix. Declare the compound index whose key path starts with the queried fields.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an IndexedDB script, skipping" };
    }
    const text = String(code);
    const queries = [...text.matchAll(MULTI_KEY_QUERY)].length;
    if (queries > 0 && !COMPOUND_INDEX.test(text)) {
      return {
        pass: false,
        failCount: queries,
        detail: ["multi-key IndexedDB query has no compound index behind it"],
        suggestion: 'Create a compound index over the queried key path (for example ["type", "status"]) before running range queries.',
      };
    }
    return { pass: true, failCount: 0, detail: [] };
  },
};
