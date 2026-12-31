/** Guardrail `duckdb-owner-named`: generic SQL and pooling sections name their owner. */

import { isDuckdbLeaf } from "./_data-duckdb-source.js";

const DELEGATING = /common table|\bcte\b|window functions?|performance tuning|transaction|migration|pooling|generic sql/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:connection-pool|migration-safety|parameterized-queries|transaction-safety)\b/u;

export const duckdbOwnerNamed = {
  id: "duckdb-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating generic SQL, transaction or pooling rules must point at the owner (rule-data-sql or the inherited rule-data rule id). A restated principle names no owner.",
  check: (code, context) => {
    if (!isDuckdbLeaf(context?.fileName)) {
      return { pass: true, note: "Not the DuckDB leaf, skipping" };
    }
    const lines = String(code).split("\n");
    const detail = [];
    for (let index = 0; index < lines.length; index += 1) {
      const heading = /^##\s+(.+)$/u.exec(lines[index]);
      if (!heading || !DELEGATING.test(heading[1])) continue;
      const body = [];
      let cursor = index + 1;
      while (cursor < lines.length) {
        const next = /^#{1,2}\s+/u.exec(lines[cursor]);
        if (next) break;
        body.push(lines[cursor]);
        cursor += 1;
      }
      const text = body.join("\n").trim();
      if (text && !OWNER.test(text)) {
        detail.push(`section "${heading[1]}" delegates generic SQL or pooling without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-data-sql or the inherited rule id (connection-pool, transaction-safety, migration-safety, parameterized-queries).",
    };
  },
};
