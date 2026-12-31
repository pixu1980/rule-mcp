/** Guardrail `duckdb-pragma-at-connect`: settings belong in connection setup. */

import { isJsFile } from "./_data-duckdb-source.js";

const ADHOC_PRAGMA = /\b(?:db|conn|connection|client|database)\.(?:run|exec|all|get|prepare|query)\s*\(\s*(["'`])\s*(?:SET\s+\w+\s*=|PRAGMA\s+\w+)/giu;

export const duckdbPragmaAtConnect = {
  id: "duckdb-pragma-at-connect",
  label: "DuckDB pragmas set at connection setup",
  description: "DuckDB configuration settings such as memory_limit or threads belong in the connection setup, not in ad-hoc SET/PRAGMA statements on a shared connection.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a DuckDB caller file, skipping" };
    }
    const detail = [];
    for (const _match of String(code).matchAll(ADHOC_PRAGMA)) {
      detail.push("configuration pragma applied ad hoc; set it in the connection setup instead");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass config (memory_limit, threads) to DuckDB.create/connect once, not via ad-hoc SET or PRAGMA calls.",
    };
  },
};
