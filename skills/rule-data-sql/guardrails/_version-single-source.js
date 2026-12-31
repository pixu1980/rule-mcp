/** Guardrail `sql-version-single-source`: a dependency version has one source and no floating series. */

import { isDataLeaf } from "./_data-sql-source.js";

const TITLE = /^#\s+rule-data-([a-z0-9-]+)\s+-\s+(.+)$/mu;
const VERSION = /\b(\d+(?:\.\d+)*(?:\.x)?\+?)\b/u;

export const sqlVersionSingleSource = {
  id: "sql-version-single-source",
  label: "Dependency version has one source",
  description:
    "A dependency version stated in both a leaf title and a router table drifts as soon as one changes. State the exact version once in the owning leaf; other references point at it.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isDataLeaf(fileName)) {
      return { pass: true, note: "Not a data leaf document, skipping" };
    }
    const text = String(code);
    const detail = [];
    const title = TITLE.exec(text);
    if (title) {
      const version = VERSION.exec(title[2])?.[1] ?? "";
      if (/\.x$/iu.test(version)) {
        detail.push(`floating version in leaf title: ${version}; state an exact version once`);
      }
      const row = new RegExp(`\\[rule-data-${title[1]}\\]\\([^)]*rule-data-${title[1]}\\/SKILL\\.md\\)`, "u");
      if (version && row.test(text)) {
        detail.push(`version ${version} is duplicated in the leaf title and a router table row`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Keep the exact version in the owning leaf title only; let the router reference the leaf without restating the number.",
    };
  },
};
