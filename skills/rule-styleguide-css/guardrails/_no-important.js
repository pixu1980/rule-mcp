/** Guardrail `css-no-important`: !important is not a specificity strategy. */

import { cssOf } from "./_css-utils.js";

export const cssNoImportant = {
  id: "css-no-important",
  label: "No !important in CSS",
  description: "!important breaks the cascade and makes the next override a bidding war. Use layer order, specificity, or a custom property instead.",
  check: (code, context) => {
    const css = cssOf(code, context);

    if (!css.trim()) {
      return { pass: true, note: "No CSS block found, skipping" };
    }

    const hits = [...css.matchAll(/!\s*important\b/giu)].map((match) => match[0]);

    return {
      pass: hits.length === 0,
      failCount: hits.length,
      detail: hits,
      suggestion: "Remove !important and fix the cascade with @layer order or a more specific selector instead.",
    };
  },
};
