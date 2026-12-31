/** File-scope helpers for the testing guardrails. */

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}

export function isPackageJson(fileName) {
  return /(?:^|\/)package\.json$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isVitestConfig(fileName) {
  return /(?:^|\/)vitest\.config\.[cm]?[jt]s$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isTestFile(fileName) {
  return /\.(?:test|spec)\.[cm]?[jt]sx?$/iu.test(String(fileName ?? ""));
}

export function isTestingLeaf(fileName) {
  return /rule-devops-testing\//u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
