/** Red suite for spec-kit-constitution-required: a Spec Kit tree keeps its project constitution. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { methodRule, methodTreeFiles } from "../../../../scripts/__tests__/fixtures/method/_helpers.mjs";

const rule = await methodRule("rule-method-spec-kit", "spec-kit-constitution-required");
const check = (fileList) => rule.check("", { fileList });
const synthetic = {
  clean: ["src/index.ts"],
  good: [".specify/memory/constitution.md", ".specify/specs/001/spec.md"],
  bad: [".specify/specs/001/spec.md", "src/index.ts"],
};

test("spec-kit-constitution-required passes trees without .specify and with the constitution", () => {
  assert.equal(check(synthetic.clean).pass, true);
  assert.equal(check(synthetic.good).pass, true);
  const none = rule.check("", {});
  assert.equal(none.pass, true);
  assert.match(none.note, /no file list supplied/i);
});

test("spec-kit-constitution-required rejects a .specify tree with no constitution in synthetic and versioned trees", () => {
  assert.equal(check(synthetic.bad).pass, false);
  assert.equal(check(methodTreeFiles("spec-kit-no-constitution")).pass, false);
});
