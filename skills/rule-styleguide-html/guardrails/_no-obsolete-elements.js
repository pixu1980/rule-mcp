/** Guardrail `html-no-obsolete-elements`: obsolete HTML elements are not used. */

import { isMarkup, withoutComments } from "./_html.js";

const OBSOLETE = [
  "center",
  "font",
  "marquee",
  "big",
  "tt",
  "acronym",
  "strike",
  "frame",
  "frameset",
  "dir",
  "blink",
  "applet",
  "basefont",
  "bgsound",
  "isindex",
  "keygen",
  "listing",
  "plaintext",
  "xmp",
];
const OBSOLETE_TAG = new RegExp(String.raw`<\s*/?\s*(${OBSOLETE.join("|")})(?=[\s/>])`, "giu");

export const htmlNoObsoleteElements = {
  id: "html-no-obsolete-elements",
  label: "Obsolete HTML elements are replaced",
  description: "Elements such as <center>, <font>, <marquee> and <big> are obsolete. Use semantic elements and CSS instead; the obsolete list comes from WHATWG HTML.",
  check: (code, context) => {
    if (!isMarkup(context?.fileName, code)) {
      return { pass: true, note: "Not markup, skipping" };
    }

    const text = withoutComments(code);
    const found = new Set();

    for (const match of text.matchAll(OBSOLETE_TAG)) {
      found.add(`obsolete element <${match[1].toLowerCase()}>`);
    }

    const detail = [...found];

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Replace obsolete elements such as <center>, <font>, <marquee> and <big> with semantic elements and CSS.",
    };
  },
};
