/** The five auth fixture trees exist with one-line READMEs and the six rules load. */
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const DIR = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/platform-auth/", import.meta.url));
const TREES = ["clean", "duplicate-jwt-rules", "matrix-restated", "unlisted-skill", "unsourced-year"];
const RULES = ["auth-dated-claims", "auth-matrix-single-source", "auth-no-duplicate-security-rules", "auth-no-stale-skill-id", "auth-owner-named", "auth-reachable"];

test("the five fixture trees each carry a one-line README", () => {
  assert.deepEqual(readdirSync(DIR).sort(), [...TREES].sort());

  for (const tree of TREES) {
    assert.deepEqual(readdirSync(join(DIR, tree)).sort(), ["README.md"], tree);
    const lines = readFileSync(join(DIR, tree, "README.md"), "utf8")
      .split("\n")
      .filter(Boolean);

    assert.equal(lines.length, 1, `${tree}/README.md must be one line`);
  }
});

test("the six auth rules load from the layer", async () => {
  const layered = await loadLayerGuardrails();
  const ids = new Set((layered.get("rule-platform-auth")?.guardrails ?? []).map((entry) => entry.id));
  const missing = RULES.filter((id) => !ids.has(id));

  assert.deepEqual(missing, [], `rule not found: ${missing.join(", ")}`);
});
