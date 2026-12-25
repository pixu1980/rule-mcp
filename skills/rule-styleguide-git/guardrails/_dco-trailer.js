/** Guardrail `commit-dco-trailer`: the message carries a Signed-off-by trailer. */

import { isCommitMessage, isSystemSubject, parseCommitMessage } from "./_message.js";

const DCO_TRAILER = /^Signed-off-by: [^\n<>]+ <[^\s<>]+@[^\s<>]+>$/mu;

export const commitDcoTrailer = {
  id: "commit-dco-trailer",
  label: "Commit message carries a Signed-off-by trailer",
  description:
    "Under the Developer Certificate of Origin the footer carries `Signed-off-by: Name <email>`; `git commit -s` adds it. System-generated merge and revert messages are exempt.",
  check: (code, context) => {
    if (!isCommitMessage(context?.fileName)) {
      return { pass: true, note: "Not a commit message, skipping" };
    }

    const parsed = parseCommitMessage(String(code));

    if (isSystemSubject(parsed.subject)) {
      return { pass: true, note: "System-generated message, exempt" };
    }

    if (DCO_TRAILER.test(parsed.body)) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["missing Signed-off-by trailer in the message body"],
      suggestion: "Sign the commit with `git commit -s` or add `Signed-off-by: Name <email>` to the footer.",
    };
  },
};
