/** File-scope helpers for the NestJS guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isNestjsLeaf(fileName) {
  return /(?:^|\/)skills\/rule-backend-nestjs\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
