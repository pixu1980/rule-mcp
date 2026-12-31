/** Red suite for changelog-formatter-ignored: configured Prettier or Biome leaves CHANGELOG.md alone. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-changelog")?.guardrails ?? []).find((entry) => entry.id === "changelog-formatter-ignored");
assert.ok(rule, "rule not found: changelog-formatter-ignored");

const configured = { fileName: ".prettierignore", fileList: [".prettierrc", ".prettierignore"] };
const biome = { fileName: "biome.json", fileList: ["biome.json"] };

test("changelog-formatter-ignored passes ignore lists and configs that exclude the generated file", () => {
  assert.equal(rule.check("node_modules\nCHANGELOG.md\n", configured).pass, true);
  assert.equal(rule.check('{ "files": { "includes": ["**", "!**/CHANGELOG.md"] } }\n', biome).pass, true);
  assert.equal(rule.check('{ "formatter": { "enabled": false } }\n', biome).pass, true);
  assert.equal(rule.check("node_modules\n", { fileName: ".prettierignore", fileList: ["src/index.js"] }).pass, true, "no formatter configured is exempt");
});

test("changelog-formatter-ignored rejects a configured formatter that would rewrite CHANGELOG.md", () => {
  assert.equal(rule.check("node_modules\n", configured).pass, false);
  assert.equal(rule.check('{ "files": { "includes": ["**"] } }\n', biome).pass, false);
});
