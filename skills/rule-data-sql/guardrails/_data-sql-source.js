/** File-scope helpers for the SQL guardrails. */

export function isSqlFile(fileName) {
  return /\.sql$/iu.test(String(fileName ?? ""));
}

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}

export function isDataLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-[a-z0-9-]+\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isSqlLeaf(fileName) {
  return /(?:^|\/)skills\/rule-data-sql\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
