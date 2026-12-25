/** Guardrail `desktop-no-duplicate-core-rules`: inherited markup and CSS rules collapse to owner pointers. */

const RESTATED = [/\bzero css classes\b/iu, /\bzero inline styles\b/iu, /\bflex first\b/iu, /\bsemantic html is mandatory\b/iu, /\bbarrel pattern\b/iu, /\bno css-in-js\b/iu];

export const desktopNoDuplicateCoreRules = {
  id: "desktop-no-duplicate-core-rules",
  label: "No duplicated core markup and CSS rules",
  description:
    "The desktop skill inherits the core markup and CSS rules from rule-styleguide-html and rule-styleguide-css. Restating them in the desktop body duplicates the owners and drifts when those rules change; keep one pointer line to the owners.",
  check: (code, context) => {
    const detail = [];
    const lines = String(code).split("\n");

    for (const [index, line] of lines.entries()) {
      if (RESTATED.some((pattern) => pattern.test(line))) {
        detail.push(`restated core rule on line ${index + 1}: ${line.trim()}`);
      }
    }

    if (context?.fileName && !/\.md$/iu.test(String(context.fileName))) {
      return { pass: true, note: "Not a skill document, skipping" };
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Replace the restated core rules with a pointer to rule-styleguide-html for markup and rule-styleguide-css for CSS.",
    };
  },
};
