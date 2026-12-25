/** Guardrail `tdd-no-assertionless-test`: a test body carries at least one assertion. */

import { isTestFile, maskSource, testBodies } from "./_test-source.js";

const ASSERTION = /\b(?:expect|assert)\s*[.(]|\.toMatchSnapshot\s*\(|\.assert\s*\./u;

export const tddNoAssertionlessTest = {
  id: "tdd-no-assertionless-test",
  label: "No test without an assertion",
  description: "A test with no assertion only checks that the code did not throw. It reports a pass without naming the behavior it protects.",
  check: (code, context) => {
    if (!isTestFile(context?.fileName)) {
      return { pass: true, note: "Not a test file, skipping" };
    }

    const bodies = testBodies(code);
    const bare = bodies.filter((body) => !ASSERTION.test(maskSource(body)));

    return {
      pass: bare.length === 0,
      failCount: bare.length,
      detail: bare.map(() => "test body has no assertion"),
      suggestion: "Add an assertion on the observable contract: expect, assert.rejects, a snapshot matcher or the node:test assert context.",
    };
  },
};
