/** File-scope helpers for the SQLite guardrails. */

export function isSqlFile(fileName) {
  return /\.sql$/iu.test(String(fileName ?? ""));
}

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isSqliteLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-sqlite\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
