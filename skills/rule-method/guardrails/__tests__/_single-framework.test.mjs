/** Phase 2 red suite for method-single-framework: one framework per repository unless FRAMEWORK.md names the active one. */
import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-method")?.guardrails ?? []).find((entry) => entry.id === "method-single-framework");
assert.ok(rule, "rule not found: method-single-framework");

const fixtures = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/method", import.meta.url));
function treeFiles(dir) {
  return readdirSync(join(fixtures, dir), { recursive: true })
    .map((name) => String(name).replaceAll("\\", "/"))
    .filter((name) => !name.endsWith("README.md"))
    .filter((name) => /\.\w+$/u.test(name))
    .sort()
    .map((name) => name);
}
const check = (fileList) => rule.check("", { fileList });
const synthetic = {
  clean: ["_bmad/agents/analyst.md", "docs/_bmad-output/plan.md", "src/index.js"],
  dual: ["_bmad/agents/analyst.md", ".specify/specs/001/spec.md", "src/index.js"],
  declared: ["_bmad/agents/analyst.md", ".specify/specs/001/spec.md", "FRAMEWORK.md"],
};

test("method-single-framework passes a clean tree, a synthetic clean tree and a declared framework", () => {
  assert.equal(check(synthetic.clean).pass, true);
  assert.equal(check(synthetic.declared).pass, true);
  assert.equal(check(treeFiles("clean")).pass, true);
  const none = rule.check("", {});
  assert.equal(none.pass, true);
  assert.match(none.note, /no file list supplied/i);
});

test("method-single-framework rejects dual markers with no FRAMEWORK.md in synthetic and versioned trees", () => {
  const report = check(synthetic.dual);
  assert.equal(report.pass, false);
  const versioned = check(treeFiles("dual-framework"));
  assert.equal(versioned.pass, false);
});
