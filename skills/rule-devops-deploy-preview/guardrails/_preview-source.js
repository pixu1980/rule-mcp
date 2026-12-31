/** File-scope helpers for the deploy-preview guardrails. */

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}

export function isYamlFile(fileName) {
  return /\.ya?ml$/iu.test(String(fileName ?? ""));
}

export function isGitlabCi(fileName) {
  return /(?:^|\/)\.?gitlab-ci[^/]*\.ya?ml$/iu.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isDeployPreviewLeaf(fileName) {
  return /rule-devops-deploy-preview\//u.test(String(fileName ?? "").replaceAll("\\", "/"));
}
