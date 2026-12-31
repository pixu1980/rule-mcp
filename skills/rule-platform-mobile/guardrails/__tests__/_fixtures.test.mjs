/** The four mobile fixture trees exist with one-line READMEs and the four rules load. */
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const DIR = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/platform-mobile/", import.meta.url));
const TREES = ["clean", "unnamed-owner", "vitest-in-native", "web-only-api"];
const RULES = ["mobile-no-stale-skill-id", "mobile-no-web-only-api", "mobile-owner-named", "mobile-test-runner"];

test("the four fixture trees each carry a one-line README", () => {
  assert.deepEqual(readdirSync(DIR).sort(), [...TREES].sort());

  for (const tree of TREES) {
    assert.deepEqual(readdirSync(join(DIR, tree)).sort(), ["README.md"], tree);
    const lines = readFileSync(join(DIR, tree, "README.md"), "utf8")
      .split("\n")
      .filter(Boolean);

    assert.equal(lines.length, 1, `${tree}/README.md must be one line`);
  }
});

test("the four mobile rules load from the layer", async () => {
  const layered = await loadLayerGuardrails();
  const ids = new Set((layered.get("rule-platform-mobile")?.guardrails ?? []).map((entry) => entry.id));
  const missing = RULES.filter((id) => !ids.has(id));

  assert.deepEqual(missing, [], `rule not found: ${missing.join(", ")}`);
});
