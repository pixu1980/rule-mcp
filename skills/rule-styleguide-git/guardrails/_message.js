/** Shared commit-message parse for the git guardrails; mirrors core/commit/_rule.js. */

export const COMMIT_TYPES = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"];
export const SYSTEM_MESSAGE_PREFIXES = ["Merge", "Revert"];

const SYSTEM_SUBJECT = new RegExp(`^(?:${SYSTEM_MESSAGE_PREFIXES.join("|")}) `, "u");
export const SUBJECT_PATTERN = new RegExp(String.raw`^(${COMMIT_TYPES.join("|")})\(([a-z0-9._-]+)\)(!?): (.+)$`, "u");

const COMMIT_MESSAGE_FILE = /(?:^|[\\/])(?:COMMIT_EDITMSG|MERGE_MSG)$|\.(?:commitmsg|commit-message)$/u;

/** Whether the file name names a commit message rather than source code. */
export function isCommitMessage(fileName) {
  return COMMIT_MESSAGE_FILE.test(String(fileName ?? "").replaceAll("\\", "/"));
}

/** Is this a system-generated subject? */
export function isSystemSubject(subject) {
  return SYSTEM_SUBJECT.test(subject ?? "");
}

/** Parse a commit message into subject, body and the pattern captures. */
export function parseCommitMessage(text = "") {
  const [first = "", ...rest] = String(text).split("\n");
  const subject = first.trim();
  const body = rest.join("\n");
  const match = SUBJECT_PATTERN.exec(subject);

  return {
    subject,
    body,
    type: match?.[1] ?? "",
    scope: match?.[2] ?? "",
    description: match?.[4] ?? "",
    valid: Boolean(match),
    breaking: Boolean(match?.[3]) || /^BREAKING[ -]CHANGE:/mu.test(body),
  };
}
