/** File-scope helpers for the validation guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isValidationLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-validation\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
