/** File-scope helpers for the Hono guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isHonoLeaf(fileName) {
  return /(?:^|\/)skills\/rule-backend-hono\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
