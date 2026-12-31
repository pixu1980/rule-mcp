/** Guardrail `commit-subject-length`: the subject stays within 72 characters. */

import { isCommitMessage, isSystemSubject, parseCommitMessage } from "./_message.js";

const MAX_LENGTH = 72;

export const commitSubjectLength = {
  id: "commit-subject-length",
  label: "Commit subject is at most 72 characters",
  description: "A subject that passes 72 characters is clipped in logs and review lists; aim for 50 and never exceed 72.",
  check: (code, context) => {
    if (!isCommitMessage(context?.fileName)) {
      return { pass: true, note: "Not a commit message, skipping" };
    }

    const parsed = parseCommitMessage(String(code));

    if (isSystemSubject(parsed.subject)) {
      return { pass: true, note: "System-generated message, exempt" };
    }

    if (parsed.subject.length <= MAX_LENGTH) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`subject has ${parsed.subject.length} characters; the limit is ${MAX_LENGTH}`],
      suggestion: "Shorten the subject to at most 72 characters (50 is the target) and move detail into the body.",
    };
  },
};
