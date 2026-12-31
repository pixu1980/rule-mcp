/** Guardrail `mongodb-owner-named`: sections delegating validation, pooling or migration name their owner. */

import { isMongoLeaf } from "./_data-mongodb-source.js";

const DELEGATING = /validation|pool|connection|migration|performance|security/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:connection-pool|migration-safety|parameterized-queries|transaction-safety)\b/u;

export const mongodbOwnerNamed = {
  id: "mongodb-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating validation, pooling, security or generic migration rules must point at the owner (rule-data-validation or an inherited rule-data rule id). A restated principle names no owner.",
  check: (code, context) => {
    if (!isMongoLeaf(context?.fileName)) {
      return { pass: true, note: "Not the MongoDB leaf, skipping" };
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
      if (text && !OWNER.test(text)) {
        detail.push(`section "${heading[1]}" delegates validation, pooling or migration policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at the inherited rule-data ids (connection-pool, migration-safety, parameterized-queries, transaction-safety) or rule-data-validation.",
    };
  },
};
