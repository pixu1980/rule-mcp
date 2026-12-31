/** Guardrail `a11y-heading-order`: heading levels do not skip. */

import { a11yRule } from "./_a11y-helpers.js";
import { attrValue, openingTags, roleTokens } from "./_aria.js";

function headingLevel(tag) {
  const native = /^h([1-6])$/u.exec(tag.name);

  if (native) {
    return Number(native[1]);
  }

  if (roleTokens(tag)?.includes("heading")) {
    const level = attrValue(tag, "aria-level");

    if (typeof level === "string" && /^[1-6]$/u.test(level.trim())) {
      return Number(level.trim());
    }
  }

  return 0;
}

export const a11yHeadingOrder = a11yRule({
  id: "a11y-heading-order",
  wcag: "1.3.1",
  label: "Heading levels do not skip",
  description: "A heading sequence that jumps from level 1 to level 3 hides a level from the outline, so a screen reader user hears a gap in the document structure.",
  suggestion: "Use the next heading level or fix the preceding heading before moving down",
  find: (code, context) => {
    const hits = [];
    let previous = 0;

    for (const tag of openingTags(code, context, context?.helpers)) {
      const level = headingLevel(tag);

      if (level === 0) {
        continue;
      }

      if (previous > 0 && level > previous + 1) {
        hits.push(`heading level ${level} skips from level ${previous} on <${tag.name}>`);
      }

      previous = level;
    }

    return hits;
  },
});
