/** Guardrail `sqlite-version-single-source`: the SQLite version has one source and no floating series. */

import { isSqliteLeaf } from "./_data-sqlite-source.js";

const TITLE = /^#\s+rule-data-sqlite\s+-\s+(.+)$/mu;
const VERSION = /\b(\d+(?:\.\d+)*(?:\.x)?\+?)\b/u;

export const sqliteVersionSingleSource = {
  id: "sqlite-version-single-source",
  label: "SQLite version has one source",
  description:
    "A dependency version stated in both the SQLite leaf title and a router table drifts as soon as one changes. State the exact version once in the owning leaf; other references point at it.",
  check: (code, context) => {
    if (!isSqliteLeaf(context?.fileName)) {
      return { pass: true, note: "Not the SQLite leaf, skipping" };
    }
    const text = String(code);
    const detail = [];
    const title = TITLE.exec(text);
    if (title) {
      const version = VERSION.exec(title[1])?.[1] ?? "";
      if (/\.x$/iu.test(version)) {
        detail.push(`floating version in leaf title: ${version}; state an exact version once`);
      }
      const row = /\[rule-data-sqlite\]\([^)]*rule-data-sqlite\/SKILL\.md\)/u;
      if (version && row.test(text)) {
        detail.push(`version ${version} is duplicated in the leaf title and a router table row`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Keep the exact SQLite version in this leaf title only; let the router reference the leaf without restating the number.",
    };
  },
};
