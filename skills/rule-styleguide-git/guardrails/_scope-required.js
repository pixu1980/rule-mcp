/** Guardrail `commit-scope-required`: the scope is present and non-empty. */

import { isCommitMessage, isSystemSubject, parseCommitMessage } from "./_message.js";

const SCOPE = /^[A-Za-z]+\(([^)]*)\)/u;

export const commitScopeRequired = {
  id: "commit-scope-required",
  label: "Commit scope is required and non-empty",
  description: "A commit subject must carry exactly one non-empty scope. A bare type or empty parentheses is rejected; the scope is free-form and not limited to a closed list.",
  check: (code, context) => {
    if (!isCommitMessage(context?.fileName)) {
      return { pass: true, note: "Not a commit message, skipping" };
    }

    const parsed = parseCommitMessage(String(code));

    if (isSystemSubject(parsed.subject)) {
      return { pass: true, note: "System-generated message, exempt" };
    }

    const match = SCOPE.exec(parsed.subject);

    if (!match) {
      return {
        pass: false,
        failCount: 1,
        detail: ["missing scope; expected type(scope): subject"],
        suggestion: "Add a scope: `type(scope): subject`, for example `fix(skills): ...`.",
      };
    }

    if (match[1].trim() === "") {
      return {
        pass: false,
        failCount: 1,
        detail: ["empty scope; scope is required"],
        suggestion: "Name the module or area inside the parentheses: `type(scope): subject`.",
      };
    }

    return { pass: true };
  },
};
