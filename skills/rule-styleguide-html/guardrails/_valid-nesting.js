/** Guardrail `html-valid-nesting`: lists contain li and p contains no block elements. */

import { isMarkup, withoutComments } from "./_html.js";

const BLOCK = "div|section|article|header|footer|nav|main|aside|ul|ol|li|dl|dt|dd|h[1-6]|table|form|figure|details|dialog|fieldset|blockquote|pre|address|hr|p";
const BLOCK_TAG = new RegExp(String.raw`<(${BLOCK})\b`, "iu");
const IMMEDIATE_BLOCK = new RegExp(String.raw`<p\b[^>]*>\s*<(${BLOCK})\b`, "giu");
const PARAGRAPH = /<p\b[^>]*>([\s\S]*?)<\/p>/giu;
const LIST = /<(ul|ol)\b[^>]*>([\s\S]*?)<\/\1\s*>/giu;

export const htmlValidNesting = {
  id: "html-valid-nesting",
  label: "HTML nesting keeps block elements out of p and li inside lists",
  description:
    "A `<p>` cannot contain a block element, and a `<ul>` or `<ol>` cannot hold content without `<li>`. Browsers repair these fragments differently and assistive tech sees a broken tree.",
  check: (code, context) => {
    if (!isMarkup(context?.fileName, code)) {
      return { pass: true, note: "Not markup, skipping" };
    }

    const text = withoutComments(code);
    const detail = [];

    for (const match of text.matchAll(PARAGRAPH)) {
      const block = BLOCK_TAG.exec(match[1]);

      if (block) {
        detail.push(`block <${block[1]}> inside <p>`);
      }
    }

    for (const match of text.matchAll(IMMEDIATE_BLOCK)) {
      detail.push(`block <${match[1]}> inside <p>`);
    }

    for (const match of text.matchAll(LIST)) {
      if (!/<li\b/iu.test(match[2])) {
        detail.push(`<${match[1]}> has no <li> item`);
      }
    }

    const unique = [...new Set(detail)];

    if (unique.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: unique.length,
      detail: unique,
      suggestion: "Move block elements outside <p>, and put <li> items inside <ul> or <ol>.",
    };
  },
};
