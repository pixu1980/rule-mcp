/** Guardrail `duckdb-analytical-only`: DuckDB serves analytics, not OLTP point writes. */

import { isSqlFile } from "./_data-duckdb-source.js";

const AUTO_ID = /\b(?:AUTO_INCREMENT|SERIAL|GENERATED\s+(?:ALWAYS\s+)?AS\s+IDENTITY)\b/giu;
const POINT_UPDATE = /\bUPDATE\s+\w+\s+SET\b[^;]*\bWHERE\s+(?:\w+\.)?(?:id|key)\s*=\s*(?:\?|\$\d+|:\w+|\d+|'[^']*')[^;]*;/giu;

export const duckdbAnalyticalOnly = {
  id: "duckdb-analytical-only",
  label: "DuckDB is used for analytics",
  description:
    "DuckDB is a columnar analytical engine, not an OLTP store. Auto-increment row ids and per-request point updates belong in a transactional database; use DuckDB for aggregations and bulk analytical reads.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(AUTO_ID)) {
      detail.push(`auto-increment id (${match[0]}) implies OLTP row writes; DuckDB is analytical-only`);
    }
    for (const _match of text.matchAll(POINT_UPDATE)) {
      detail.push("per-row UPDATE by id is an OLTP point-write pattern; DuckDB is analytical-only");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use a transactional database for point writes; load batches and aggregate with DuckDB over Parquet or in-memory tables.",
    };
  },
};
