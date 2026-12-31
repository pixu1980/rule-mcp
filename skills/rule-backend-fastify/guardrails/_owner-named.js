/** Guardrail `fastify-owner-named`: sections delegating validation, pooling or logging name their owner. */

import { isFastifyLeaf } from "./_backend-fastify-source.js";

const DELEGATING = /validation|pool|connection|logging|performance/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const fastifyOwnerNamed = {
  id: "fastify-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating validation, pooling, logging or performance rules must point at the owner (rule-backend, rule-data-validation, rule-devops-observability, rule-data's connection-pool or inherited rule-backend ids).",
  check: (code, context) => {
    if (!isFastifyLeaf(context?.fileName)) {
      return { pass: true, note: "Not the Fastify leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates validation, pooling or logging policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-data-validation, rule-devops-observability, rule-data (connection-pool) or an inherited rule-backend id.",
    };
  },
};
