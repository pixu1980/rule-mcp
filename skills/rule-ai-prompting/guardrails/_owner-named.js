/** Guardrail `ai-prompt-owner-named`: sections delegating context, evals or lifecycle name their owner. */

import { isPromptingLeaf } from "./_ai-prompting-source.js";

const DELEGATING = /context|evals|lifecycle|stop prompting/iu;
const OWNER =
  /\brule-(?:ai|data|backend|devops|frontend|meta|platform|process|styleguide|toolchain|ui)-[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const aiPromptOwnerNamed = {
  id: "ai-prompt-owner-named",
  label: "Delegating sections name their owner",
  description:
    "Sections delegating context, evals or lifecycle policy must point at the owning skill (rule-ai-context-engineering, rule-ai-evals, rule-process-ai, rule-process-code-review).",
  check: (code, context) => {
    if (!isPromptingLeaf(context?.fileName)) {
      return { pass: true, note: "Not the AI prompting leaf, skipping" };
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
        detail.push(`section "${heading[1]}" delegates context, evals or lifecycle policy without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point at rule-ai-context-engineering, rule-ai-evals, rule-process-ai or rule-process-code-review.",
    };
  },
};
