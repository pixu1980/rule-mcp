/** Guardrail `tdd-no-focused-test`: a committed .only narrows the suite to one test. */

import { isTestFile, maskSource } from "./_test-source.js";

const FOCUSED = /\b(?:describe|it|test|context)\s*\.\s*only\s*\(/gu;

export const tddNoFocusedTest = {
  id: "tdd-no-focused-test",
  label: "No committed .only on a test or describe block",
  description:
    "A committed .only silently disables the rest of the suite. The Vitest config refuses it with allowOnly; a focused test left in the code is a green build that ran one test.",
  check: (code, context) => {
    if (!isTestFile(context?.fileName)) {
      return { pass: true, note: "Not a test file, skipping" };
    }

    const matches = [...maskSource(code).matchAll(FOCUSED)];

    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map(() => "focused .only call found in a test or describe block"),
      suggestion: "Remove the .only and run the whole focused suite. Use the test name filter on the command line while iterating.",
    };
  },
};
