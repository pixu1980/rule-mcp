/** Guardrail `workers-examples-pass-guardrails`: shipped examples pass the catalog guardrails. */

import { isExampleFile } from "./_workers-source.js";

const EXPORT = /^\s*export\s+(?:async\s+)?(?:function|class|const|let|var)\b/u;
const BLOCK = /^\s*(?:if|for|while|switch|try)\s*\(/u;
const SCAFFOLD_PREVIOUS = /^\s*(?:\/\/|\/\*|\*|if|for|while|switch|try|case|default)/u;

export const workersExamplesPassGuardrails = {
  id: "workers-examples-pass-guardrails",
  label: "Shipped example code passes the catalog guardrails",
  description:
    "The runnable examples are reference code the skill teaches. An export without JSDoc or a multi-line blank block fails the same rules every generated project follows.",
  check: (code, context) => {
    if (!isExampleFile(context?.fileName)) {
      return { pass: true, note: "Not a shipped workers example, skipping" };
    }
    const text = String(code);
    const lines = text.split("\n");
    const detail = [];

    for (let index = 0; index < lines.length; index += 1) {
      if (!EXPORT.test(lines[index])) continue;
      let cursor = index - 1;
      while (cursor >= 0 && (lines[cursor].trim() === "" || lines[cursor].trimStart().startsWith("@"))) cursor -= 1;
      if (!lines[cursor]?.trim().endsWith("*/")) {
        detail.push(`example export lacks JSDoc: ${lines[index].trim().slice(0, 80)}`);
      }
    }

    for (let index = 1; index < lines.length - 1; index += 1) {
      if (!BLOCK.test(lines[index])) continue;
      const previous = lines[index - 1].trim();
      const scaffolding = previous === "" || previous.endsWith("{") || previous.startsWith("}") || SCAFFOLD_PREVIOUS.test(previous);
      if (!scaffolding) {
        detail.push(`example multi-line block lacks a blank line above (js-blank-lines-blocks): ${lines[index].trim()}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add JSDoc above every exported symbol and remove empty-line runs so the example passes the catalog guardrails.",
    };
  },
};
