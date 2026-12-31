/** File-scope helpers for the AI context engineering guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isContextLeaf(fileName) {
  return /(?:^|\/)skills\/rule-ai-context-engineering\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
