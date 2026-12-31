/** File-scope helpers for the observability guardrails. */

export function isJsFile(fileName) {
  return /\.[cm]?js$/iu.test(String(fileName ?? ""));
}

export function isYamlFile(fileName) {
  return /\.ya?ml$/iu.test(String(fileName ?? ""));
}

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}
