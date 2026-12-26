/** File-scope helpers for the DuckDB guardrails. */

export function isSqlFile(fileName) {
  return /\.sql$/iu.test(String(fileName ?? ""));
}

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isDuckdbLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-duckdb\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
