/** Phase 2 red suite for bmad-dual-scaffold: one _bmad root and one manifest per tree. */
import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-method-bmad")?.guardrails ?? []).find((entry) => entry.id === "bmad-dual-scaffold");
assert.ok(rule, "rule not found: bmad-dual-scaffold");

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
  clean: ["_bmad/agents/analyst.md", "_bmad/_manifest.yaml"],
  duplicateRoots: ["_bmad/agents/analyst.md", "packages/app/_bmad/agents/analyst.md"],
  duplicateManifests: ["_bmad/_manifest.yaml", "_bmad/_config/manifest.yaml"],
};

test("bmad-dual-scaffold passes a single _bmad root and one manifest", () => {
  assert.equal(check(synthetic.clean).pass, true);
  assert.equal(check(treeFiles("clean")).pass, true);
  const none = rule.check("", {});
  assert.equal(none.pass, true);
  assert.match(none.note, /no file list supplied/i);
});

test("bmad-dual-scaffold rejects duplicate _bmad roots and duplicate manifests on synthetic and versioned trees", () => {
  assert.equal(check(synthetic.duplicateRoots).pass, false);
  assert.equal(check(synthetic.duplicateManifests).pass, false);
  assert.equal(check(treeFiles("dual-scaffold")).pass, false);
});
