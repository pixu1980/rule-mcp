/** Guardrail `test-no-fixed-sleep`: tests wait for conditions, not fixed sleeps. */

import { isTestFile } from "./_testing-source.js";

const FIXED_SLEEP = /\bsetTimeout\s*\([^,\n]+,\s*\d+\s*\)|\bsleep\s*\(\s*\d+\s*\)/gu;

export const testNoFixedSleep = {
  id: "test-no-fixed-sleep",
  label: "No fixed sleeps in tests",
  description: "A fixed setTimeout or sleep makes a test slow and flaky. Wait for the observable condition (waitFor, a promise or an event).",
  check: (code, context) => {
    if (!isTestFile(context?.fileName)) {
      return { pass: true, note: "Not a test file, skipping" };
    }
    const matches = [...String(code).matchAll(FIXED_SLEEP)];
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map((match) => `fixed sleep in test: ${match[0].trim()}`),
      suggestion: "Replace the fixed sleep with vi.waitFor, an explicit promise or an event expectation.",
    };
  },
};
