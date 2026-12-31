/** Guardrail `test-no-focused`: no committed .only focused test. */
// Overlap on record (owner decision): restates rule-process-tdd's shipped tdd-no-focused-test under the backlog id.
import { isTestFile } from "./_testing-source.js";

const FOCUSED = /\b(?:test|it|describe|context)\.only\s*\(/gu;

export const testNoFocused = {
  id: "test-no-focused",
  label: "No committed .only focused test",
  description: "A committed .only disables the rest of the suite. Focused tests are a local iteration tool, never a commit.",
  check: (code, context) => {
    if (!isTestFile(context?.fileName)) {
      return { pass: true, note: "Not a test file, skipping" };
    }
    const matches = [...String(code).matchAll(FOCUSED)];
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map((match) => `focused test call: ${match[0].trim()}`),
      suggestion: "Remove .only and run the full focused suite.",
    };
  },
};
