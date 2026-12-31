/** Guardrail `node-owner-named`: sections delegating tests, containers or observability name their owner. */

import { isNodeLeaf } from "./_backend-node-source.js";

const DELEGATING = /testing|test suite|tests|container|observability|logging|pool|queue/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const nodeOwnerNamed = {
  id: "node-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections restating tests, containers, observability or pooling policy must point at the owner (rule-devops-testing, rule-devops-docker, rule-devops-observability, rule-backend-workers or inherited rule-backend ids).",
  check: (code, context) => {
    if (!isNodeLeaf(context?.fileName)) {
      return { pass: true, note: "Not the Node leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates tests, containers or observability policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-devops-testing, rule-devops-docker, rule-devops-observability, rule-backend-workers or an inherited rule-backend id.",
    };
  },
};
