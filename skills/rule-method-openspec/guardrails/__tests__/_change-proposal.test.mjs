/** Red suite for openspec-change-proposal: every active OpenSpec change directory has a proposal. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { methodRule, methodTreeFiles } from "../../../../scripts/__tests__/fixtures/method/_helpers.mjs";

const rule = await methodRule("rule-method-openspec", "openspec-change-proposal");
const check = (fileList) => rule.check("", { fileList });
const synthetic = {
  clean: ["src/index.ts"],
  good: ["openspec/changes/add-dark-mode/proposal.md", "openspec/changes/add-dark-mode/specs/theme/spec.md"],
  archive: ["openspec/changes/archive/2025-01-23-add-dark-mode/specs/theme/spec.md"],
  bad: ["openspec/changes/add-dark-mode/specs/theme/spec.md"],
};

test("openspec-change-proposal passes clean trees, active changes with a proposal and archives", () => {
  assert.equal(check(synthetic.clean).pass, true);
  assert.equal(check(synthetic.good).pass, true);
  assert.equal(check(synthetic.archive).pass, true);
  const none = rule.check("", {});
  assert.equal(none.pass, true);
  assert.match(none.note, /no file list supplied/i);
});

test("openspec-change-proposal rejects an active change with no proposal in synthetic and versioned trees", () => {
  assert.equal(check(synthetic.bad).pass, false);
  assert.equal(check(methodTreeFiles("openspec-missing-proposal")).pass, false);
});
