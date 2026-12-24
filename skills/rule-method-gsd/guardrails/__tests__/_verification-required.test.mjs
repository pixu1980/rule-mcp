/** Red suite for gsd-verification-required: a GSD phase plan has a verification file before it is done. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { methodRule, methodTreeFiles } from "../../../../scripts/__tests__/fixtures/method/_helpers.mjs";

const rule = await methodRule("rule-method-gsd", "gsd-verification-required");
const check = (fileList) => rule.check("", { fileList });
const synthetic = {
  clean: ["src/index.ts"],
  good: ["planning/phases/01-alpha/01-01-PLAN.md", "planning/phases/01-alpha/01-VERIFICATION.md"],
  bad: ["planning/phases/01-alpha/01-01-PLAN.md"],
  dottedGood: [".planning/phases/02-beta/02-01-PLAN.md", ".planning/phases/02-beta/02-VERIFICATION.md"],
};

test("gsd-verification-required passes phases with verification and trees with no phases", () => {
  assert.equal(check(synthetic.clean).pass, true);
  assert.equal(check(synthetic.good).pass, true);
  assert.equal(check(synthetic.dottedGood).pass, true);
  const none = rule.check("", {});
  assert.equal(none.pass, true);
  assert.match(none.note, /no file list supplied/i);
});

test("gsd-verification-required rejects a phase plan with no verification in synthetic and versioned trees", () => {
  assert.equal(check(synthetic.bad).pass, false);
  assert.equal(check(methodTreeFiles("gsd-missing-verification")).pass, false);
});
