/** Guardrail `workers-examples-pass-guardrails`: shipped examples pass the catalog guardrails. */

import { isExampleFile } from "./_workers-source.js";

const EXPORT = /^\s*export\s+(?:async\s+)?(?:function|class|const|let|var)\b/u;
const BLANK_RUN = /\n{3,}/u;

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
      if (EXPORT.test(lines[index])) {
        const previous = lines[index - 1]?.trim() ?? "";
        if (!previous.endsWith("*/")) {
          detail.push(`example export lacks JSDoc: ${lines[index].trim().slice(0, 80)}`);
        }
      }
    }

    if (BLANK_RUN.test(text)) {
      detail.push("example code has a multi-line blank block (js-blank-lines-blocks)");
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add JSDoc above every exported symbol and remove empty-line runs so the example passes the catalog guardrails.",
    };
  },
};
