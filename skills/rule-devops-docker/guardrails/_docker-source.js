/** File-scope helpers for the Docker guardrails. */

export function isDockerfile(fileName) {
  return /(?:^|\/)(?:Dockerfile(?:\.[^/]*)?|[^/]*\.dockerfile)$/iu.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isDockerignore(fileName) {
  return /(?:^|\/)\.dockerignore$/u.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isCompose(fileName) {
  return /(?:^|\/)(?:docker-)?compose(?:\.[^/]*)?\.ya?ml$/iu.test(String(fileName ?? "").replaceAll("\\", "/"));
}

export function isMarkdown(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}
