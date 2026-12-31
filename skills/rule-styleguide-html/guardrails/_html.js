/** Shared markup helpers for the HTML guardrails. */

const DOCUMENT = /\.html?$/iu;
const MARKUP = /\.(?:html?|vue|svelte|astro|jsx|tsx)$/iu;
const SCRIPT = /\.[cm]?js$/iu;
const COMMENT = /<!--[\s\S]*?-->/gu;

/** Normalize a file name for extension checks. */
export function normalize(fileName) {
  return String(fileName ?? "").replaceAll("\\", "/");
}

/** Is this an HTML document file? */
export function isHtmlDocument(fileName) {
  return DOCUMENT.test(normalize(fileName));
}

function templateHasMarkup(code) {
  for (const match of String(code).matchAll(/`(?:\\.|[^`\\])*`/gu)) {
    if (/<[a-z][\w-]*[\s/>]/u.test(match[0])) {
      return true;
    }
  }

  return false;
}

/** Is this markup, or a component script that returns markup? */
export function isMarkup(fileName, code) {
  const file = normalize(fileName);

  if (DOCUMENT.test(file) || MARKUP.test(file)) {
    return true;
  }

  return SCRIPT.test(file) && templateHasMarkup(code);
}

/** Strip HTML comments so prose inside them cannot trigger a rule. */
export function withoutComments(code) {
  return String(code).replaceAll(COMMENT, "");
}

/** Does one opening tag carry a non-empty attribute? */
export function hasAttr(tag, name) {
  return new RegExp(String.raw`\b${name}\s*=\s*(?:"[^"]+"|'[^']+'|[^\s"'>]+)`, "iu").test(tag);
}
