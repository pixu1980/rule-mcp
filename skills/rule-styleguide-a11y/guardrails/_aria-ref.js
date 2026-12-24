/** Guardrail `a11y-aria-ref`: ARIA id references point at ids that exist. */

import { a11yRule } from "./_a11y-helpers.js";
import { attrValue, hasAttr, openingTags } from "./_aria.js";

const REFS = ["aria-labelledby", "aria-controls", "aria-describedby"];

export const a11yAriaRef = a11yRule({
  id: "a11y-aria-ref",
  wcag: "4.1.2",
  label: "ARIA id references point at rendered ids",
  description: "aria-labelledby, aria-controls and aria-describedby naming an id that is not in the document leave the control unnamed, uncontrolled or unexplained.",
  suggestion: "Point the reference at an id present in the rendered markup, or remove the dead reference",
  find: (code, context) => {
    const tags = openingTags(code, context, context?.helpers);
    const ids = new Set();

    for (const tag of tags) {
      const id = attrValue(tag, "id");

      if (typeof id === "string" && id.trim() !== "") {
        ids.add(id.trim());
      }
    }

    const hits = [];

    for (const tag of tags) {
      for (const attr of REFS) {
        if (!hasAttr(tag, attr)) {
          continue;
        }

        const value = attrValue(tag, attr);

        if (value === null) {
          continue;
        }

        for (const ref of value.trim().split(/\s+/u).filter(Boolean)) {
          if (!ids.has(ref)) {
            hits.push(`${attr}="${ref}" on <${tag.name}> points at no id`);
          }
        }
      }
    }

    return hits;
  },
});
