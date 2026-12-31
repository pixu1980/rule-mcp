/** File-scope helpers for the AI agent architecture guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isAgentLeaf(fileName) {
  return /(?:^|\/)skills\/rule-ai-agent-architecture\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
