/** Guardrail `express-owner-named`: sections delegating validation, pooling or layout name their owner. */

import { isExpressLeaf } from "./_backend-express-source.js";

const DELEGATING = /validation|pool|performance|layout|layered|structure|file tree|architecture|application/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const expressOwnerNamed = {
  id: "express-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating validation, pooling, layout or hardening rules must point at the owner (rule-backend, rule-backend-security, rule-data-validation or the inherited rule-backend ids). A restated principle names no owner.",
  check: (code, context) => {
    if (!isExpressLeaf(context?.fileName)) {
      return { pass: true, note: "Not the Express leaf, skipping" };
    }
    const lines = String(code).split("\n");
    const detail = [];
    for (let index = 0; index < lines.length; index += 1) {
      const heading = /^##\s+(.+)$/u.exec(lines[index]);
      if (!heading || !DELEGATING.test(heading[1])) continue;
      const body = [];
      let cursor = index + 1;
      while (cursor < lines.length && !/^#{1,2}\s+/u.test(lines[cursor])) {
        body.push(lines[cursor]);
        cursor += 1;
      }
      const text = body.join("\n").trim();
      if (text && !OWNER.test(`${heading[1]}\n${text}`)) {
        detail.push(`section "${heading[1]}" delegates validation, pooling or layout policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-backend, rule-backend-security, rule-data-validation or the inherited rule-backend area ids.",
    };
  },
};
