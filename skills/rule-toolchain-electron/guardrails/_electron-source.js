/** File-scope helpers for the Electron runtime guardrails. */

const JS_FILE = /\.[cm]?[jt]sx?$/iu;
const WEB_FILE = /\.(?:[cm]?[jt]sx?|html?)$/iu;

export function isJsFile(fileName) {
  return JS_FILE.test(String(fileName ?? ""));
}

export function isWebFile(fileName) {
  return WEB_FILE.test(String(fileName ?? ""));
}

export function isMarkdownFile(fileName) {
  return /\.mdx?$/iu.test(String(fileName ?? ""));
}
