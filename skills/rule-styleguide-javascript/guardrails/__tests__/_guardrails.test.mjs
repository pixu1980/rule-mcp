/** The current JavaScript formatting guardrails are registered with checks. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAILS } from "../index.js";

const EXPECTED_IDS = [
  "js-array-flat-map",
  "js-blank-line-before-return",
  "js-blank-line-between-methods",
  "js-blank-lines-blocks",
  "js-const-top",
  "js-for-loop-braces",
  "js-if-braces",
  "js-new-for-builtins",
  "js-no-array-for-each",
  "js-no-blank-lines-in-blocks",
  "js-no-inline-blocks",
  "js-node-protocol",
  "js-prefer-replace-all",
  "js-prefer-set-has",
  "js-single-line-method",
  "js-throw-new-error",
];

test("the formatting guardrails still hold and each has a check", () => {
  assert.deepEqual(
    GUARDRAILS.map((rule) => rule.id),
    EXPECTED_IDS,
    "the registry matches the sixteen current formatting rules",
  );

  for (const rule of GUARDRAILS) {
    assert.equal(typeof rule.check, "function", `${rule.id} has a check`);
    assert.equal(typeof rule.label, "string", `${rule.id} has a label`);
  }
});
