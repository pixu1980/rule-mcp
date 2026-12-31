/** Guardrail `react-css-modules-consistent`: the body does not forbid CSS Modules. */

import { isMarkdown } from "./_react-source.js";

const FORBIDS = /\b(?:no|without|forbid\w*|disallow\w*)\s+CSS[ -]Modules?\b|CSS[ -]Modules?\s+(?:are|is)\s+(?:not\s+allowed|forbidden|disallowed)\b/iu;

export const reactCssModulesConsistent = {
  id: "react-css-modules-consistent",
  label: "Body and Guardrails agree that CSS Modules are allowed",
  description: "The Guardrails section and the external-CSS owner rule accept CSS Modules. A body that forbids them contradicts its own checker.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isMarkdown(fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    if (fileName && !/rule-frontend-react\//u.test(fileName)) {
      return { pass: true, note: "Not the React leaf, skipping" };
    }
    const match = FORBIDS.exec(String(code));
    if (!match) {
      return { pass: true, note: "CSS Modules are not forbidden" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: [`body forbids CSS Modules while the Guardrails section allows them: "${match[0]}"`],
      suggestion: "Remove the CSS Modules ban: external CSS files or CSS Modules are allowed, matching the external-css owner rule.",
    };
  },
};
