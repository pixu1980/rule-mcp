/** Phase 2 red suite for method-output-not-in-src: methodology artifacts stay out of src and skills. */
import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-method")?.guardrails ?? []).find((entry) => entry.id === "method-output-not-in-src");
assert.ok(rule, "rule not found: method-output-not-in-src");

const fixtures = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/method", import.meta.url));
function treeFiles(dir) {
  return readdirSync(join(fixtures, dir), { recursive: true })
    .map((name) => String(name).replaceAll("\\", "/"))
    .filter((name) => !name.endsWith("README.md"))
    .filter((name) => /\.\w+$/u.test(name))
    .sort();
}
const check = (fileList) => rule.check("", { fileList });
const synthetic = {
  clean: ["_bmad/agents/analyst.md", "docs/_bmad-output/plan.md", "src/index.js"],
  badOutput: ["src/_bmad-output/story.md"],
  badSpecify: ["src/.specify/specs/001/spec.md"],
  badOpenSpec: ["skills/openspec/changes/add-dark-mode/spec.md"],
};

test("method-output-not-in-src passes clean output outside src and skills", () => {
  assert.equal(check(synthetic.clean).pass, true);
  assert.equal(check(treeFiles("clean")).pass, true);
  const none = rule.check("", {});
  assert.equal(none.pass, true);
  assert.match(none.note, /no file list supplied/i);
});

test("method-output-not-in-src rejects _bmad-output, .specify and openspec/changes under src or skills", () => {
  assert.equal(check(synthetic.badOutput).pass, false);
  assert.equal(check(synthetic.badSpecify).pass, false);
  assert.equal(check(synthetic.badOpenSpec).pass, false);
  assert.equal(check(treeFiles("output-in-src")).pass, false);
});
