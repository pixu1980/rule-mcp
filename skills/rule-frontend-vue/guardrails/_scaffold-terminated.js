/** Guardrail `vue-scaffold-terminated`: the scaffold block closes on an exact heading. */

import { isMarkdown } from "./_vue-source.js";

export const vueScaffoldTerminated = {
  id: "vue-scaffold-terminated",
  label: "Scaffold block closes on an exact Guardrails heading",
  description: "The scaffold parser starts at `## Project Scaffolding` and ends at the exact `## Guardrails` heading. A decorated heading cannot terminate the block.",
  check: (code, context) => {
    if (!isMarkdown(context?.fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    const lines = String(code).split("\n");
    const start = lines.findIndex((line) => /^##\s+Project Scaffolding\b/u.test(line));
    if (start < 0) return { pass: true, note: "No scaffold block" };
    const end = lines.findIndex((line, index) => index > start && /^##\s+Guardrails\s*$/u.test(line));
    if (end > start) return { pass: true, note: "Scaffold block is terminated" };
    const laterSection = lines.slice(start + 1).some((line) => /^##\s+/u.test(line));
    if (!laterSection) return { pass: true, note: "Scaffold block runs to EOF with no later section" };
    return {
      pass: false,
      failCount: 1,
      detail: ["unterminated scaffold block: no exact `## Guardrails` heading after `## Project Scaffolding`"],
      suggestion: "Put `## Project Scaffolding` above an exact `## Guardrails` heading, or add an explicit end marker after the scaffold start.",
    };
  },
};
