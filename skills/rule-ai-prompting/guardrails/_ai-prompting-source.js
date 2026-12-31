/** File-scope helpers for the AI prompting guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isPromptingLeaf(fileName) {
  return /(?:^|\/)skills\/rule-ai-prompting\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
