/** Guardrail `html-boilerplate`: a page carries doctype, charset, viewport and title. */

import { hasAttr, isHtmlDocument, withoutComments } from "./_html.js";

export const htmlBoilerplate = {
  id: "html-boilerplate",
  label: "HTML page carries doctype, charset, viewport and title",
  description:
    "A complete HTML page starts with `<!DOCTYPE html>` and declares UTF-8 charset, a responsive viewport and a non-empty title. The `lang` attribute belongs to `a11y-html-lang`, not this rule.",
  check: (code, context) => {
    if (!isHtmlDocument(context?.fileName)) {
      return { pass: true, note: "Not an HTML document, skipping" };
    }

    const text = withoutComments(code);
    const metaTags = [...text.matchAll(/<meta\b[^>]*>/giu)].map((match) => match[0]);
    const title = /<title\b[^>]*>([\s\S]*?)<\/title>/iu.exec(text);
    const missing = [];

    if (!/<!\s*doctype\s+html\b[^>]*>/iu.test(text)) {
      missing.push("doctype");
    }

    if (!metaTags.some((tag) => /\bcharset\s*=\s*["']?utf-8["']?/iu.test(tag))) {
      missing.push("charset");
    }

    if (!metaTags.some((tag) => /\bname\s*=\s*["']?viewport["']?/iu.test(tag) && /\bcontent\s*=\s*["'][^"']*width\s*=\s*device-width/iu.test(tag))) {
      missing.push("viewport");
    }

    if (!title || title[1].replaceAll(/<[^>]*>/gu, "").trim() === "") {
      missing.push("title");
    }

    if (missing.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: missing.length,
      detail: missing.map((item) => `missing ${item}`),
      suggestion: 'Add <!DOCTYPE html>, <meta charset="utf-8">, <meta name="viewport" content="width=device-width"> and a non-empty <title>.',
    };
  },
};
