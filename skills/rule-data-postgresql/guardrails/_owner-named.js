/** Guardrail `postgresql-owner-named`: sections delegating generic SQL, migrations or pooling name their owner. */

import { isPostgresqlLeaf } from "./_data-postgresql-source.js";

const DELEGATING = /migration|connection|pool|generic sql|query optimization/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:connection-pool|migration-safety|parameterized-queries|transaction-safety)\b/u;

export const postgresqlOwnerNamed = {
  id: "postgresql-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating generic SQL, migration or pooling rules must point at the owner (rule-data-sql or the inherited rule-data ids such as migration-safety or connection-pool). A restated principle names no owner.",
  check: (code, context) => {
    if (!isPostgresqlLeaf(context?.fileName)) {
      return { pass: true, note: "Not the PostgreSQL leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates generic SQL, migration or pooling policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-data-sql or the inherited rule-data ids (connection-pool, migration-safety, parameterized-queries, transaction-safety).",
    };
  },
};
