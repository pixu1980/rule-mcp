/** Guardrail `idb-owner-named`: sections delegating persistence or worker policy name their owner. */

import { isIndexedDbLeaf } from "./_data-indexed-db-source.js";

const DELEGATING = /persistence|quota|worker|offline sync|background sync|storage policy/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:connection-pool|migration-safety|parameterized-queries|transaction-safety)\b/u;

export const idbOwnerNamed = {
  id: "idb-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating persistence policy, quota handling or worker usage must point at the owner (rule-frontend-workers for workers, inherited rule-data safety ids or the owning data leaf). A restated principle names no owner.",
  check: (code, context) => {
    if (!isIndexedDbLeaf(context?.fileName)) {
      return { pass: true, note: "Not the IndexedDB leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates persistence or worker policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-frontend-workers for worker usage or the inherited rule-data ids (transaction-safety, migration-safety, connection-pool, parameterized-queries).",
    };
  },
};
