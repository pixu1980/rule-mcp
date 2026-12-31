/** File-scope helpers for the devops CI pipeline guardrails. */

export function isPipelineFile(fileName) {
  return /(?:^|\/)\.gitlab-ci\.ya?ml$|(?:^|\/)\.gitlab\/[^/]+\.ya?ml$/iu.test(String(fileName ?? "").replaceAll("\\", "/"));
}
