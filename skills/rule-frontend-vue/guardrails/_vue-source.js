/** File-scope helpers for the Vue guardrails. */

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}
