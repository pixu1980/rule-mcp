/** Guardrail `node-workers-owner-named`: browser/observability sections name their owner. */

import { isWorkersLeaf } from "./_backend-workers-source.js";

const DELEGATING = /main thread|browser|frontend|observability|monitoring|metrics/iu;
const OWNER =
  /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection|connection-pool|migration-safety|parameterized-queries|transaction-safety)\b/u;

export const nodeWorkersOwnerNamed = {
  id: "node-workers-owner-named",
  label: "Browser and observability sections name their owner",
  description:
    "Sections delegating browser worker behavior or production observability must point at the owner (rule-frontend-workers, rule-devops-observability or inherited rule ids).",
  check: (code, context) => {
    if (!isWorkersLeaf(context?.fileName)) {
      return { pass: true, note: "Not the backend workers leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates browser or observability policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-frontend-workers for browser workers or rule-devops-observability for production metrics.",
    };
  },
};
