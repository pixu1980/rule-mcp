/** File-scope helpers for the backend security guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isSecurityLeaf(fileName) {
  return /(?:^|\/)skills\/rule-backend-security\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
