/** File-scope helpers for the Express guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isExpressLeaf(fileName) {
  return /(?:^|\/)skills\/rule-backend-express\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
