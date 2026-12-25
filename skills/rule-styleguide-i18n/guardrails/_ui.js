/** Shared UI-file trigger and comment stripping for the i18n guardrails. */

const UI_EXTENSION = /\.(?:js|jsx|ts|tsx|vue|svelte|html|css)$/iu;
const MARKDOWN = /\.mdx?$/iu;

/** Normalize a file name for extension checks. */
export function normalize(fileName) {
  return String(fileName ?? "").replaceAll("\\", "/");
}

/** Is this a UI source file (and never a Markdown document)? */
export function isUiFile(fileName) {
  const file = normalize(fileName);

  return UI_EXTENSION.test(file) && !MARKDOWN.test(file);
}

/** Strip block, HTML and line comments before matching code. */
export function withoutComments(code) {
  return String(code)
    .replaceAll(/\/\*[\s\S]*?\*\//gu, " ")
    .replaceAll(/<!--[\s\S]*?-->/gu, " ")
    .replaceAll(/(^|[^:\\])\/\/[^\n]*/gmu, "$1");
}
