/** Guardrail `preview-todos-labelled`: TODO markers say what to replace. */

import { isYamlFile } from "./_preview-source.js";

const TODO = /#\s*TODO\b([^\n]*)/gu;

export const previewTodosLabelled = {
  id: "preview-todos-labelled",
  label: "Template TODO markers are labelled",
  description: "Every `# TODO` marker in a template must say what to replace, in the form `# TODO adapt: ...`. A bare marker leaves the adapter guessing.",
  check: (code, context) => {
    if (!isYamlFile(context?.fileName)) {
      return { pass: true, note: "Not a YAML template, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(TODO)) {
      const rest = match[1] ?? "";
      if (!/^[^:]*:\s*\S+/u.test(rest)) {
        detail.push(`TODO marker does not say what to replace: ${match[0].trim()}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Label each marker with `# TODO adapt: <what to replace>`.",
    };
  },
};
