/** File-scope helpers for the workers guardrails. */

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}

export function isExampleFile(fileName) {
  return /rule-frontend-workers\/(?:references\/)?examples\/.*\.[cm]?js$/iu.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isDispatcher(fileName) {
  return /(?:^|\/)skills\/rule\/SKILL\.md$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isJsFile(fileName) {
  return /\.[cm]?js$/iu.test(String(fileName ?? ""));
}
