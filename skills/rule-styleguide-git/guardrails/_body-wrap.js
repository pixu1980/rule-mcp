/** Guardrail `commit-body-wrap`: body lines stay within 72 characters. */

import { isCommitMessage, isSystemSubject, parseCommitMessage } from "./_message.js";

const MAX_LENGTH = 72;

export const commitBodyWrap = {
  id: "commit-body-wrap",
  label: "Commit body lines are at most 72 characters",
  description: "Body and footer lines wrap at 72 columns so logs and terminals do not fold them. The subject line and comment lines are handled elsewhere.",
  check: (code, context) => {
    if (!isCommitMessage(context?.fileName)) {
      return { pass: true, note: "Not a commit message, skipping" };
    }

    const parsed = parseCommitMessage(String(code));

    if (isSystemSubject(parsed.subject)) {
      return { pass: true, note: "System-generated message, exempt" };
    }

    const lines = String(code).split(/\r?\n/u);
    const long = [];

    for (let index = 1; index < lines.length; index += 1) {
      const line = lines[index];

      if (line.startsWith("#") || line.length <= MAX_LENGTH) {
        continue;
      }

      long.push(`line ${index + 1} has ${line.length} characters`);
    }

    if (long.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: long.length,
      detail: long,
      suggestion: "Wrap body and footer lines at 72 columns.",
    };
  },
};
