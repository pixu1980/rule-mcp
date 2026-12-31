/** Guardrail `testing-thresholds-single-source`: threshold numbers live in one place. */

import { isMarkdown, isTestingLeaf } from "./_testing-source.js";

export const testingThresholdsSingleSource = {
  id: "testing-thresholds-single-source",
  label: "Threshold numbers live in one source",
  description: "The coverage threshold numbers are stated once in the config section; a second stack example points back at the first instead of restating the numbers.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isMarkdown(fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    if (fileName && !isTestingLeaf(fileName)) {
      return { pass: true, note: "Not the Testing leaf, skipping" };
    }
    const count = [...String(code).matchAll(/\bthresholds\s*:/gu)].length;
    return {
      pass: count <= 1,
      failCount: count > 1 ? count - 1 : 0,
      detail: count > 1 ? [`threshold numbers restated in ${count} threshold blocks; keep one single source`] : [],
      suggestion: "Keep the thresholds once in the config section; let the second stack point at the first.",
    };
  },
};
