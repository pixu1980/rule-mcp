/** Guardrail `hono-owner-named`: sections delegating rate limiting, headers or pooling name their owner. */

import { isHonoLeaf } from "./_backend-hono-source.js";

const DELEGATING = /validation|rate.?limit|header|pool|connection|cors|helmet/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const honoOwnerNamed = {
  id: "hono-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating rate limiting, headers, validation or pooling rules must point at the owner (rule-backend-security, rule-data-validation, rule-data's connection-pool or inherited rule-backend ids).",
  check: (code, context) => {
    if (!isHonoLeaf(context?.fileName)) {
      return { pass: true, note: "Not the Hono leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates rate limiting, headers or pooling policy without naming an owner`);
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
