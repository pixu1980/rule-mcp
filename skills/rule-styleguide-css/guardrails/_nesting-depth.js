/** Guardrail `css-nesting-depth`: selectors nest at most two levels below their root. */

import { cssOf } from "./_css-utils.js";

const MAX_DEPTH = 3;

export const cssNestingDepth = {
  id: "css-nesting-depth",
  label: "Selectors nest at most two levels deep",
  description: "Deep CSS nesting recreates the specificity chains the flat element-and-attribute strategy exists to remove; two nested levels below the root are the limit.",
  check: (code, context) => {
    const css = cssOf(code, context);

    if (!css.trim()) {
      return { pass: true, note: "No CSS block found, skipping" };
    }

    const hits = [];
    const stack = [];
    let preludeStart = 0;

    for (let index = 0; index < css.length; index += 1) {
      const char = css[index];

      if (char === ";" || char === "}") {
        if (char === "}") {
          stack.pop();
        }
        preludeStart = index + 1;
        continue;
      }

      if (char !== "{") {
        continue;
      }

      const prelude = css.slice(preludeStart, index).trim();
      const atRule = prelude.startsWith("@");
      const parent = stack.at(-1);
      const parentDepth = parent?.depth ?? 0;
      const inKeyframes = parent?.keyframes === true || /^@keyframes\b/iu.test(prelude);
      let depth = parentDepth;

      if (!atRule && !inKeyframes) {
        depth = parentDepth + 1;

        if (depth > MAX_DEPTH) {
          hits.push(`${prelude.slice(0, 80)} (nesting depth ${depth})`);
        }
      }

      stack.push({ depth, keyframes: inKeyframes });
      preludeStart = index + 1;
    }

    return {
      pass: hits.length === 0,
      failCount: hits.length,
      detail: hits,
      suggestion: "Flatten the selector or move the nested rule to its own top-level selector; nest at most two levels below the root.",
    };
  },
};
