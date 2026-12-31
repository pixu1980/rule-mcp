/** File-scope helpers for the MySQL guardrails. */

export function isSqlFile(fileName) {
  return /\.sql$/iu.test(String(fileName ?? ""));
}

export function isMysqlLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-mysql\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
