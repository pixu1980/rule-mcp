/** Guardrail `meta-no-duplicate-core-rules`: core markup and CSS rules collapse to one pointer. */

const META_LEAF = /(?:^|\/)(?:skills\/)?rule-meta-(?:astro|next|nuxt|remix)\/(?:SKILL\.md|references\/)/u;
const RESTATED = [/\bzero css classes\b/iu, /\bzero inline styles\b/iu, /\bflex first\b/iu, /\bsemantic html is mandatory\b/iu];

function coreSectionIsPointer(code) {
  const lines = String(code).split("\n");
  const start = lines.findIndex((line) => /^##\s+core rules\b/iu.test(line));

  if (start < 0) {
    return false;
  }

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^##\s+/u.test(line));
  const body = (end < 0 ? rest : rest.slice(0, end)).join("\n");

  return /\[rule-styleguide[^\]]*\]|\[rule-frontend[^\]]*\]|\(\.\.\/rule-(?:styleguide|frontend)[^)]*\)/u.test(body);
}

export const metaNoDuplicateCoreRules = {
  id: "meta-no-duplicate-core-rules",
  label: "No duplicated core markup and CSS rules",
  description: "Meta leaves inherit the markup and CSS rules from the styleguide owners. Restating them grows the leaf and drifts from the owners; keep one pointer sentence.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");

    if (fileName && !META_LEAF.test(fileName)) {
      return { pass: true, note: "Not a meta leaf document, skipping" };
    }

    if (coreSectionIsPointer(code)) {
      return { pass: true, note: "Core Rules is a pointer to the owners" };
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

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Replace the restated core rules with one pointer to rule-styleguide-css and rule-styleguide-html.",
    };
  },
};
