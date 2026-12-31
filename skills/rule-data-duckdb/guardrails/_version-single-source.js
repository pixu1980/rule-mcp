/** Guardrail `duckdb-version-single-source`: the DuckDB version has one source and no floating series. */

import { isDuckdbLeaf } from "./_data-duckdb-source.js";

const TITLE = /^#\s+rule-data-duckdb\s+-\s+(.+)$/mu;
const VERSION = /\b(\d+(?:\.\d+)*(?:\.x)?\+?)\b/u;

export const duckdbVersionSingleSource = {
  id: "duckdb-version-single-source",
  label: "DuckDB version has one source",
  description:
    "A dependency version stated in both the DuckDB leaf title and a router table drifts as soon as one changes. State the exact version once in the owning leaf; other references point at it.",
  check: (code, context) => {
    if (!isDuckdbLeaf(context?.fileName)) {
      return { pass: true, note: "Not the DuckDB leaf, skipping" };
    }
    const text = String(code);
    const detail = [];
    const title = TITLE.exec(text);
    if (title) {
      const version = VERSION.exec(title[1])?.[1] ?? "";
      if (/\.x$/iu.test(version)) {
        detail.push(`floating version in leaf title: ${version}; state an exact version once`);
      }
      const row = /\[rule-data-duckdb\]\([^)]*rule-data-duckdb\/SKILL\.md\)/u;
      if (version && row.test(text)) {
        detail.push(`version ${version} is duplicated in the leaf title and a router table row`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Keep the exact DuckDB version in this leaf title only; let the router reference the leaf without restating the number.",
    };
  },
};
