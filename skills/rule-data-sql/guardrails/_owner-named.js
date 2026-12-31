/** Guardrail `sql-owner-named`: sections delegating safety or dialect specifics name the owner. */

import { isSqlLeaf } from "./_data-sql-source.js";

const DELEGATING = /transaction|migration|dialect|safety|see also|related|references|delegat/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:connection-pool|migration-safety|parameterized-queries|transaction-safety)\b/u;

export const sqlOwnerNamed = {
  id: "sql-owner-named",
  label: "Delegating sections name their owner",
  description: "Migration, transaction, dialect or safety sections must point at the owning rule (or the inherited rule-data safety rule). A restated principle names no owner.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isSqlLeaf(fileName)) {
      return { pass: true, note: "Not the SQL leaf, skipping" };
    }
    const lines = String(code).split("\n");
    const detail = [];
    for (let index = 0; index < lines.length; index += 1) {
      const heading = /^#{2,3}\s+(.+)$/u.exec(lines[index]);
      if (!heading || !DELEGATING.test(heading[1])) continue;
      const level = lines[index].match(/^#+/u)?.[0].length ?? 2;
      const body = [];
      let cursor = index + 1;
      while (cursor < lines.length) {
        const next = /^(#{1,3})\s+/u.exec(lines[cursor]);
        if (next && next[1].length <= level) break;
        body.push(lines[cursor]);
        cursor += 1;
      }
      const text = body.join("\n").trim();
      if (text && !OWNER.test(text)) {
        detail.push(`section "${heading[1]}" delegates safety/dialect rules without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at the inherited rule id (for example migration-safety or transaction-safety) or the owning dialect skill.",
    };
  },
};
