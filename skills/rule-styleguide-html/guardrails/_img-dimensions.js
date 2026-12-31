/** Guardrail `html-img-dimensions`: every img reserves space with dimensions or an aspect ratio. */

import { hasAttr, isMarkup, withoutComments } from "./_html.js";

const IMG = /<img\b[^>]*>/giu;

export const htmlImgDimensions = {
  id: "html-img-dimensions",
  label: "Images declare width and height or an aspect ratio",
  description:
    "An `<img>` without intrinsic `width` and `height`, or an explicit `aspect-ratio`, lets the layout shift when it loads. Declare the dimensions so the browser reserves the box.",
  check: (code, context) => {
    if (!isMarkup(context?.fileName, code)) {
      return { pass: true, note: "Not markup, skipping" };
    }

    const text = withoutComments(code);
    const detail = [];

    for (const match of text.matchAll(IMG)) {
      const tag = match[0];
      const sized = hasAttr(tag, "width") && hasAttr(tag, "height");
      const ratio = /\baspect-ratio\s*:/iu.test(tag);

      if (!sized && !ratio) {
        detail.push(`img without width and height: ${tag.slice(0, 80)}`);
      }
    }

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Add width and height attributes (or an explicit aspect-ratio) to every <img>.",
    };
  },
};
