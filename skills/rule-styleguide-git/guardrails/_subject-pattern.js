/** Guardrail `commit-subject-pattern`: the subject is type(scope): subject. */

import { isCommitMessage, isSystemSubject, parseCommitMessage } from "./_message.js";

export const commitSubjectPattern = {
  id: "commit-subject-pattern",
  label: "Commit subject uses type(scope): subject",
  description:
    "Every commit subject is a Conventional Commit with one of the eleven accepted types and a mandatory scope, followed by ': ' and a non-empty description. System-generated merge and revert subjects are exempt.",
  check: (code, context) => {
    if (!isCommitMessage(context?.fileName)) {
      return { pass: true, note: "Not a commit message, skipping" };
    }

    const parsed = parseCommitMessage(String(code));

    if (isSystemSubject(parsed.subject)) {
      return { pass: true, note: "System-generated message, exempt" };
    }

    if (parsed.valid) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`invalid subject: ${parsed.subject || "(empty)"}`],
      suggestion: "Use `type(scope): subject` with a mandatory scope, for example `feat(skills): add naming`.",
    };
  },
};
