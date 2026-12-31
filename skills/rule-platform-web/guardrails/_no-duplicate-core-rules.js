/** Guardrail `platform-no-duplicate-core-rules`: core markup and CSS rules collapse to owner pointers. */

const RESTATED = [/\bzero css classes\b/iu, /\bzero inline styles\b/iu, /\bflex first\b/iu, /\bsemantic html is mandatory\b/iu];

export const platformNoDuplicateCoreRules = {
  id: "platform-no-duplicate-core-rules",
  label: "No duplicated core markup and CSS rules",
  description:
    "The web umbrella inherits the core markup and CSS rules from rule-styleguide-css and rule-styleguide-html. Restating them duplicates the owners and drifts when those rules change; keep one pointer line.",
  check: (code, context) => {
    if (context?.fileName && !/\.md$/iu.test(String(context.fileName))) {
      return { pass: true, note: "Not a markdown document, skipping" };
    }

    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");

    if (/rule-styleguide-(?:css|html)\/SKILL\.md$/u.test(fileName)) {
      return { pass: true, note: "The styleguide owner defines these rules" };
    }

    const detail = [];
    const lines = String(code).split("\n");
    let inFence = false;

    for (const [index, line] of lines.entries()) {
      if (line.trimStart().startsWith("```")) {
        inFence = !inFence;
        continue;
      }

      if (!inFence && RESTATED.some((pattern) => pattern.test(line))) {
        detail.push(`restated core rule on line ${index + 1}: ${line.trim()}`);
      }
    }

    if (detail.length === 0) {
      return { pass: true, note: "No restated core rules" };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Replace the restated core rules with a pointer to rule-styleguide-css and rule-styleguide-html.",
    };
  },
};
