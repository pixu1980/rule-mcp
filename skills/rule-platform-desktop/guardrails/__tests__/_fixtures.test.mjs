/** The six desktop fixture trees exist with one-line READMEs and the six rules load. */
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const DIR = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/platform-desktop/", import.meta.url));
const TREES = ["clean", "ghost-plugin", "unserved-aux", "duplicate-core-rules", "unnamed-owner", "matrix-drift"];
const RULES = ["desktop-no-ghost-plugin", "desktop-aux-served", "desktop-no-duplicate-core-rules", "desktop-owner-named", "desktop-no-stale-skill-id", "desktop-platform-matrix"];

test("the six fixture trees each carry a one-line README", () => {
  assert.deepEqual(readdirSync(DIR).sort(), [...TREES].sort());

  for (const tree of TREES) {
    assert.deepEqual(readdirSync(join(DIR, tree)).sort(), ["README.md"], tree);
    const lines = readFileSync(join(DIR, tree, "README.md"), "utf8")
      .split("\n")
      .filter(Boolean);

    assert.equal(lines.length, 1, `${tree}/README.md must be one line`);
  }
});

test("the six desktop rules load from the layer", async () => {
  const layered = await loadLayerGuardrails();
  const ids = new Set((layered.get("rule-platform-desktop")?.guardrails ?? []).map((entry) => entry.id));
  const missing = RULES.filter((id) => !ids.has(id));

  assert.deepEqual(missing, [], `rule not found: ${missing.join(", ")}`);
});
