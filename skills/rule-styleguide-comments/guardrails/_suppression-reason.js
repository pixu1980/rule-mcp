/** Guardrail `comment-suppression-reason`: a suppression carries a reason on its line. */

import { commentLines, isSourceFile, scanComments } from "./_comments.js";

const DIRECTIVES = [
  "eslint-disable-next-line",
  "eslint-disable-line",
  "eslint-disable",
  "stylelint-disable-next-line",
  "stylelint-disable-line",
  "stylelint-disable",
  "@ts-expect-error",
  "@ts-ignore",
  "@ts-nocheck",
  "rule-mcp-allow",
  "biome-ignore",
];

function reasonOnLine(directive, tail) {
  if (directive.startsWith("eslint") || directive.startsWith("stylelint") || directive === "rule-mcp-allow") {
    return /(?:^|\s)--\s*\S/u.test(tail);
  }

  if (directive === "biome-ignore") {
    return /(?::|--)\s*\S/u.test(tail);
  }

  return tail.trim() !== "";
}

export const commentSuppressionReason = {
  id: "comment-suppression-reason",
  label: "Suppressions carry a reason on the same line",
  description:
    "A lint, type or guardrail suppression without a reason hides why the exception exists. Line-scoped forms with a stated reason keep the exception visible and removable.",
  check: (code, context) => {
    if (!isSourceFile(context?.fileName)) {
      return { pass: true, note: "Not a source file, skipping" };
    }

    const detail = [];

    for (const comment of scanComments(code)) {
      for (const line of commentLines(comment)) {
        for (const directive of DIRECTIVES) {
          if (!line.startsWith(directive) || !/^(?:$|\s|:)/u.test(line.slice(directive.length))) {
            continue;
          }

          const tail = line.slice(directive.length).trim();

          if (!reasonOnLine(directive, tail)) {
            detail.push(`suppression has no reason on the line: ${line}`);
          }

          break;
        }
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add a reason after -- on the suppression line, or remove the suppression.",
    };
  },
};
