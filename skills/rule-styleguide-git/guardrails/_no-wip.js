/** Guardrail `commit-no-wip`: no WIP or unsquashed fixup! on main. */

import { isCommitMessage, isSystemSubject, parseCommitMessage } from "./_message.js";

const FIXUP = /^(?:fixup|squash)! /u;
const WIP = /\bWIP\b/u;
const WIP_PREFIX = /^wip\b/iu;
const PROTECTED = new Set(["", "HEAD", "main", "master"]);

export const commitNoWip = {
  id: "commit-no-wip",
  label: "No WIP or unsquashed fixup! commit on main",
  description: "A WIP marker or an unsquashed fixup! commit belongs on a feature branch, not on main. Squash the fixup with `git rebase -i --autosquash` before merging.",
  check: (code, context) => {
    if (!isCommitMessage(context?.fileName)) {
      return { pass: true, note: "Not a commit message, skipping" };
    }

    const parsed = parseCommitMessage(String(code));

    if (isSystemSubject(parsed.subject)) {
      return { pass: true, note: "System-generated message, exempt" };
    }

    const branch = String(context?.branch ?? "");

    if (!PROTECTED.has(branch)) {
      return { pass: true, note: `Branch ${branch} is not main` };
    }

    const subject = parsed.subject;

    if (FIXUP.test(subject)) {
      return {
        pass: false,
        failCount: 1,
        detail: [`unsquashed fixup! or squash! commit on ${branch || "main"}: ${subject}`],
        suggestion: "Squash the fixup into its target with `git rebase -i --autosquash` before the main branch.",
      };
    }

    if (WIP.test(subject) || WIP_PREFIX.test(subject)) {
      return {
        pass: false,
        failCount: 1,
        detail: [`WIP commit on ${branch || "main"}: ${subject}`],
        suggestion: "Finish the change before committing on main, or use a feature branch for WIP work.",
      };
    }

    return { pass: true };
  },
};
