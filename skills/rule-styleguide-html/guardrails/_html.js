/** Shared markup helpers for the HTML guardrails. */

const DOCUMENT = /\.html?$/iu;
const MARKUP = /\.(?:html?|vue|svelte|astro|jsx|tsx)$/iu;
const SCRIPT = /\.[cm]?js$/iu;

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
  let text = String(code);

  for (;;) {
    const start = text.indexOf("<!--");

    if (start === -1) {
      return text;
    }

    const end = text.indexOf("-->", start + 4);

    if (end === -1) {
      text = `${text.slice(0, start)}${text.slice(start + 4)}`;
      continue;
    }

    text = `${text.slice(0, start)}${text.slice(end + 3)}`;
  }
}

/** Strip markup tags left to right without a regex sanitizer. */
export function stripTags(code) {
  const input = String(code);
  let output = "";
  let index = 0;

  while (index < input.length) {
    const open = input.indexOf("<", index);

    if (open === -1) {
      output += input.slice(index);
      break;
    }

    output += input.slice(index, open);
    const close = input.indexOf(">", open + 1);

    if (close === -1) {
      output += input.slice(open);
      break;
    }

    index = close + 1;
  }

  return output;
}

/** Does one opening tag carry a non-empty attribute? */
export function hasAttr(tag, name) {
  return new RegExp(String.raw`\b${name}\s*=\s*(?:"[^"]+"|'[^']+'|[^\s"'>]+)`, "iu").test(tag);
}
