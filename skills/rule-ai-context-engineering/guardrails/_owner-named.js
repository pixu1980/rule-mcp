/** Guardrail `context-owner-named`: sections delegating prompting, evals or handoff name their owner. */

import { isContextLeaf } from "./_ai-context-source.js";

const DELEGATING = /handoff|compaction|prompting|evals/iu;
const OWNER =
  /\brule-(?:ai|data|backend|devops|frontend|meta|platform|process|styleguide|toolchain|ui)-[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const contextOwnerNamed = {
  id: "context-owner-named",
  label: "Delegating sections name their owner",
  description: "Sections delegating prompting, evals or the handoff artifact must name the owner (rule-ai-prompting, rule-ai-evals, rule-process-ai, rule_tool_handoff).",
  check: (code, context) => {
    if (!isContextLeaf(context?.fileName)) {
      return { pass: true, note: "Not the context engineering leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates prompting, evals or handoff policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-ai-prompting, rule-ai-evals, rule-process-ai or rule_tool_handoff.",
    };
  },
};
