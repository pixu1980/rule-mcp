/** Guardrail `css-unit-system`: font sizes and spacing use relative units, not px. */

import { cssOf } from "./_css-utils.js";

const SPACING = /^(?:margin|padding)(?:-[a-z-]+)?$|^(?:gap|row-gap|column-gap|letter-spacing|word-spacing)$/iu;
const PX = /\b\d*\.?\d+px\b/giu;

export const cssUnitSystem = {
  id: "css-unit-system",
  label: "Font sizes and spacing use relative units",
  description: "px ignores root font scaling and user zoom; font sizes and spacing belong in rem or em, while px stays for hairline borders.",
  check: (code, context) => {
    const css = cssOf(code, context);

    if (!css.trim()) {
      return { pass: true, note: "No CSS block found, skipping" };
    }

    const detail = [];

    for (const match of css.matchAll(/(?:^|[;{])\s*([a-z-]+)\s*:\s*([^;{}]+)/giu)) {
      const property = match[1].toLowerCase();
      const value = match[2].trim();

      if (property.startsWith("--")) {
        continue;
      }

      if ((property === "font-size" || SPACING.test(property)) && PX.test(value)) {
        detail.push(`${property}: ${value}`);
      }

      PX.lastIndex = 0;
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use rem or em for font-size and spacing; keep px only for borders or hairlines.",
    };
  },
};
