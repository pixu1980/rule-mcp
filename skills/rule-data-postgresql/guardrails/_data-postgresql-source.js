/** File-scope helpers for the PostgreSQL guardrails. */

export function isSqlFile(fileName) {
  return /\.sql$/iu.test(String(fileName ?? ""));
}

export function isPostgresqlLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-postgresql\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
