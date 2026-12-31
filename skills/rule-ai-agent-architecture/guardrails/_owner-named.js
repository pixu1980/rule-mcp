/** Guardrail `agent-owner-named`: sections delegating browser agents or evals name their owner. */

import { isAgentLeaf } from "./_ai-agent-source.js";

const DELEGATING = /browser|judging|telemetry|evals|context|agent framework/iu;
const OWNER =
  /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection|connection-pool|migration-safety|parameterized-queries|transaction-safety)\b/u;

export const agentOwnerNamed = {
  id: "agent-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections delegating context, evals, telemetry or the browser-agent delivery contract must point at the owning skill (rule-ai-context-engineering, rule-ai-evals, rule-devops-observability, rule-platform-web).",
  check: (code, context) => {
    if (!isAgentLeaf(context?.fileName)) {
      return { pass: true, note: "Not the AI agent leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates context, evals, telemetry or delivery policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-ai-context-engineering, rule-ai-evals, rule-devops-observability or rule-platform-web.",
    };
  },
};
