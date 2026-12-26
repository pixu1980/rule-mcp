/** Guardrail `testing-coverage-thresholds`: vitest config carries a thresholds block. */

import { isVitestConfig } from "./_testing-source.js";

export const testingCoverageThresholds = {
  id: "testing-coverage-thresholds",
  label: "Coverage thresholds are configured",
  description: "A vitest config with no thresholds block measures coverage without failing under it. Thresholds are mandatory in local config and CI.",
  check: (code, context) => {
    if (!isVitestConfig(context?.fileName)) {
      return { pass: true, note: "Not a vitest config, skipping" };
    }
    if (/\bthresholds\s*:/u.test(String(code))) {
      return { pass: true, note: "Thresholds block present" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["vitest config has no coverage thresholds block"],
      suggestion: "Add coverage.thresholds with statements, branches, functions and lines.",
    };
  },
};
