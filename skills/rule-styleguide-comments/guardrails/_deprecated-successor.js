/** Guardrail `comment-deprecated-successor`: a deprecated export names its successor. */

import { isSourceFile, scanComments } from "./_comments.js";

const DEPRECATED = /(?:^|[\s*])@deprecated\b/u;
const SUCCESSOR = /\{@link(?:code|plain)?\s+[^}]+\}|@see\s+\S+|@deprecated[^\n]*(?:\b(?:use|see|migrate\s+to|switch\s+to|replaced\s+by|superseded\s+by)\b[^\n]*[\w`]|`[^`]+`)/iu;

export const commentDeprecatedSuccessor = {
  id: "comment-deprecated-successor",
  label: "A deprecated export names its successor",
  description: "A JSDoc @deprecated tag with no successor leaves the migration guesswork. Name the replacement with {@link}, @see or a use sentence.",
  check: (code, context) => {
    if (!isSourceFile(context?.fileName)) {
      return { pass: true, note: "Not a source file, skipping" };
    }

    const detail = [];

    for (const comment of scanComments(code)) {
      if (DEPRECATED.test(comment.text) && !SUCCESSOR.test(comment.text)) {
        detail.push(`@deprecated has no successor: ${comment.text.trim().slice(0, 120)}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Name the replacement in the same JSDoc block, for example `@deprecated Use {@link renderPanel} instead.`",
    };
  },
};
