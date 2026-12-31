/** File-scope helpers for the backend worker guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isWorkersLeaf(fileName) {
  return /(?:^|\/)skills\/rule-backend-workers\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
