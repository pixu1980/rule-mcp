/** File-scope helpers for the AI evals guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isEvalsLeaf(fileName) {
  return /(?:^|\/)skills\/rule-ai-evals\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
