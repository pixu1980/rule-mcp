/** Guardrail `angular-css-modules-consistent`: the body does not forbid CSS Modules. */

import { isMarkdown } from "./_angular-source.js";

const FORBIDS = /\b(?:no|without|forbid\w*|disallow\w*)\s+CSS[ -]Modules?\b|CSS[ -]Modules?\s+(?:are|is)\s+(?:not\s+allowed|forbidden|disallowed)\b/iu;

export const angularCssModulesConsistent = {
  id: "angular-css-modules-consistent",
  label: "The body does not forbid CSS Modules",
  description:
    "The external-CSS owner rule documents CSS Modules as allowed beside Angular styleUrl and framework-native imports. A body that forbids them contradicts the checker.",
  check: (code, context) => {
    if (!isMarkdown(context?.fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    const match = FORBIDS.exec(String(code));
    if (!match) {
      return { pass: true, note: "CSS Modules are not forbidden" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: [`body forbids CSS Modules while the engine rule allows them: "${match[0]}"`],
      suggestion: "Remove the CSS Modules ban and align the text with the external-CSS owner: Angular styleUrl, CSS Modules and framework-native imports are allowed.",
    };
  },
};
