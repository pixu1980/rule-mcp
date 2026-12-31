/** Guardrail `ai-prompt-output-reviewed`: generated output is reviewed before it lands. */

import { isJsFile } from "./_ai-prompting-source.js";

const MERGE = /\b(?:autoMerge|auto_merge|merge)\s*:\s*true\b|\bmergePullRequest\s*\(/u;
const REVIEW = /review|approv|human|guardrail|rule_tool_check/iu;

export const aiPromptOutputReviewed = {
  id: "ai-prompt-output-reviewed",
  label: "Generated output is reviewed before it lands",
  description: "Generated code merged with no review step named is code nobody read. Name the review, approval or guardrail step before the merge.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an AI prompting file, skipping" };
    }
    const text = String(code);
    if (!MERGE.test(text) || REVIEW.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["generated output is merged with no review step named (ai-prompt-output-reviewed)"],
      suggestion: "Require human review or guardrails before merging generated output.",
    };
  },
};
