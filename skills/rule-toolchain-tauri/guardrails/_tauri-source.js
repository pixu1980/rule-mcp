/** File-scope helpers for the Tauri runtime guardrails. */

const RUST_FILE = /\.rs$/iu;
const JSON_FILE = /\.json$/iu;
const SCRIPT_FILE = /\.[cm]?[jt]sx?$/iu;
const MARKDOWN_FILE = /\.mdx?$/iu;

export function isRustFile(fileName) {
  return RUST_FILE.test(String(fileName ?? ""));
}

export function isTauriConfig(fileName) {
  return JSON_FILE.test(String(fileName ?? ""));
}

export function isConfigOrScript(fileName) {
  return JSON_FILE.test(String(fileName ?? "")) || SCRIPT_FILE.test(String(fileName ?? ""));
}

export function isMarkdownFile(fileName) {
  return MARKDOWN_FILE.test(String(fileName ?? ""));
}
