/** Guardrail `vue-no-duplicate-core-rules`: shared core rules collapse to a pointer. */

import { isMarkdown } from "./_vue-source.js";

const RESTATED = [
  /\bzero CSS classes\b/iu,
  /\bzero inline styles\b/iu,
  /\bsemantic HTML is mandatory\b/iu,
  /\bbarrel pattern\b/iu,
  /\bflex first\b/iu,
  /\bno scoped\b[^\n]*<style>/iu,
  /\bno utility CSS frameworks\b/iu,
];

export const vueNoDuplicateCoreRules = {
  id: "vue-no-duplicate-core-rules",
  label: "Shared core rules are a pointer, not a restatement",
  description: "Markup, CSS, semantic HTML, barrel, flex and style rules are owned by rule-styleguide-* skills. Restating them in the leaf makes two copies that drift.",
  check: (code, context) => {
    if (!isMarkdown(context?.fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    const body = String(code)
      .replace(/^---\n[\s\S]*?\n---\n/u, "")
      .split("\n")
      .filter((line) => !/^\s*#/u.test(line))
      .join("\n");
    const hits = RESTATED.filter((pattern) => pattern.test(body)).map((pattern) => pattern.source);
    return {
      pass: hits.length === 0,
      failCount: hits.length,
      detail: hits.map((source) => `body restates the shared core rules: ${source}`),
      suggestion: "Replace the restated core rules with one pointer at rule-styleguide-css, rule-styleguide-html and rule-styleguide-file-tree, and keep the Vue-specific lines.",
    };
  },
};
