/** Guardrail `html-landmarks`: a page has main and navigation landmarks. */

import { isHtmlDocument, withoutComments } from "./_html.js";

const MAIN = /<main\b|\brole\s*=\s*["']main["']/iu;
const NAV = /<nav\b|\brole\s*=\s*["']navigation["']/iu;

export const htmlLandmarks = {
  id: "html-landmarks",
  label: "HTML page has main and navigation landmarks",
  description:
    "A page without a `<main>` or a navigation landmark gives assistive technology no shortcut to the primary content or the navigation. Use the native elements; ARIA in HTML defines their roles.",
  check: (code, context) => {
    if (!isHtmlDocument(context?.fileName)) {
      return { pass: true, note: "Not an HTML document, skipping" };
    }

    const text = withoutComments(code);
    const missing = [];

    if (!MAIN.test(text)) {
      missing.push("missing <main> landmark");
    }

    if (!NAV.test(text)) {
      missing.push("missing <nav> navigation landmark");
    }

    if (missing.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: missing.length,
      detail: missing,
      suggestion: "Add a <main> landmark for the primary content and a <nav> landmark for navigation.",
    };
  },
};
