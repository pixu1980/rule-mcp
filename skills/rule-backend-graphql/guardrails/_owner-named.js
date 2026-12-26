/** Guardrail `graphql-owner-named`: sections delegating auth, validation or pooling name their owner. */

import { isGraphqlLeaf } from "./_backend-graphql-source.js";

const DELEGATING = /authoriz|auth|validation|pool|connection|logging/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const graphqlOwnerNamed = {
  id: "graphql-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating authorization, validation or pooling rules must point at the owner (rule-backend-security, rule-data-validation, rule-data's connection-pool or inherited rule-backend ids).",
  check: (code, context) => {
    if (!isGraphqlLeaf(context?.fileName)) {
      return { pass: true, note: "Not the GraphQL leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates auth, validation or pooling policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-backend-security, rule-data-validation, rule-data (connection-pool) or an inherited rule-backend id.",
    };
  },
};
