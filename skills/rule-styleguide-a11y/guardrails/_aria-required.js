/** Guardrail `a11y-aria-required`: a role carries its required states and properties. */

import { a11yRule } from "./_a11y-helpers.js";
import { attrValue, hasAttr, isFocusable, openingTags, roleTokens } from "./_aria.js";

export const a11yAriaRequired = a11yRule({
  id: "a11y-aria-required",
  wcag: "4.1.2",
  label: "A role carries its required states and properties",
  description: "A role without its required states or properties has no usable state for a screen reader; the widget announces but cannot express its value or checked state.",
  suggestion: "Add every required aria-* state or property, or use the native element",
  find: (code, context) => {
    const requiredMap = context?.helpers?.ARIA_REQUIRED ?? {};
    const conditional = new Set(context?.helpers?.ARIA_CONDITIONAL_REQUIRED ?? []);
    const hits = [];

    for (const tag of openingTags(code, context, context?.helpers)) {
      const tokens = roleTokens(tag);

      if (!tokens) {
        continue;
      }

      for (const role of tokens) {
        const required = requiredMap[role];

        if (!required || (conditional.has(role) && !isFocusable(tag))) {
          continue;
        }

        for (const name of required) {
          const value = hasAttr(tag, name) ? attrValue(tag, name) : undefined;

          if (value === undefined || value === "") {
            hits.push(`role "${role}" on <${tag.name}> requires ${name}`);
          }
        }
      }
    }

    return hits;
  },
});
