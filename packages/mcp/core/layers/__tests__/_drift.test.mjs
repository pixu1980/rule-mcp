/** Drift gate: every skill's frontmatter guardrails match its guardrails folder. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "../_guardrails.js";

test("every skill's guardrail frontmatter matches the folder beside it", async () => {
  const loaded = await loadLayerGuardrails();

  assert.deepEqual(loaded.problems, [], `guardrail drift across skills:\n${JSON.stringify(loaded.problems, null, 2)}`);
});
