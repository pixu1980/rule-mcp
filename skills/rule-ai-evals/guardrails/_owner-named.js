/** Guardrail `eval-owner-named`: sections delegating the harness, telemetry or review process name their owner. */

import { isEvalsLeaf } from "./_ai-evals-source.js";

const DELEGATING = /harness|telemetry|review|continuous|evals|annotation/iu;
const OWNER =
  /\brule-(?:ai|data|backend|devops|frontend|meta|platform|process|styleguide|toolchain|ui)-[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const evalOwnerNamed = {
  id: "eval-owner-named",
  label: "Delegating sections name their owner",
  description: "Sections delegating the harness, telemetry or review process must point at the owning skill (rule-devops-observability, rule-process-ai, rule-devops-testing).",
  check: (code, context) => {
    if (!isEvalsLeaf(context?.fileName)) {
      return { pass: true, note: "Not the AI evals leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates the harness, telemetry or review process without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-devops-observability, rule-process-ai or rule-devops-testing.",
    };
  },
};
