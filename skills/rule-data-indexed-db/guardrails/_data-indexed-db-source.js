/** File-scope helpers for the IndexedDB guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isIndexedDbLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-indexed-db\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
