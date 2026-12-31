/** Guardrail `a11y-aria-valid`: only defined aria-* attributes and concrete role values. */

import { a11yRule } from "./_a11y-helpers.js";
import { openingTags, roleTokens } from "./_aria.js";

export const a11yAriaValid = a11yRule({
  id: "a11y-aria-valid",
  wcag: "4.1.2",
  label: "ARIA attributes and role values come from WAI-ARIA 1.2",
  description: "An unknown aria-* attribute or role value is ignored or misread by assistive technology; an abstract role breaks the role model outright.",
  suggestion: "Use a WAI-ARIA 1.2 attribute and a concrete role value, or remove the invalid ARIA",
  find: (code, context) => {
    const knownRoles = new Set(context?.helpers?.ARIA_ROLES ?? []);
    const abstractRoles = new Set(context?.helpers?.ARIA_ABSTRACT_ROLES ?? []);
    const knownAttributes = new Set(context?.helpers?.ARIA_ATTRIBUTES ?? []);
    const hits = [];

    for (const tag of openingTags(code, context, context?.helpers)) {
      for (const name of Object.keys(tag.attrs)) {
        if (name.startsWith("aria-") && !knownAttributes.has(name)) {
          hits.push(`unknown attribute ${name} on <${tag.name}>`);
        }
      }

      const tokens = roleTokens(tag);

      if (tokens === null) {
        continue;
      }

      for (const token of tokens) {
        if (abstractRoles.has(token)) {
          hits.push(`abstract role "${token}" on <${tag.name}>`);
        } else if (!knownRoles.has(token)) {
          hits.push(`unknown role "${token}" on <${tag.name}>`);
        }
      }
    }

    return hits;
  },
});
