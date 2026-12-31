/** File-scope helpers for the SolidJS guardrails. */

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}

export function isJsFile(fileName) {
  return /\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}
