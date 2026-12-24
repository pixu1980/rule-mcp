/** Red suite for readme-no-fabricated-numbers: numeric claims carry a source. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-readme")?.guardrails ?? []).find((entry) => entry.id === "readme-no-fabricated-numbers");
assert.ok(rule, "rule not found: readme-no-fabricated-numbers");

test("readme-no-fabricated-numbers passes sourced claims and ignores code", () => {
  const good = "# Widget\n\nWidget is 50% faster than grep ([benchmark](https://example.com/bench)).\n";
  const measured = "# Widget\n\n**Small.** 141 bytes (measured with size-limit).\n";
  const code = "# Widget\n\n```sh\nPORT=3000\n```\n";
  for (const body of [good, measured, code]) {
    assert.equal(rule.check(body, { fileName: "README.md" }).pass, true);
  }
});

test("readme-no-fabricated-numbers rejects an unsourced numeric claim", () => {
  const report = rule.check("# Widget\n\nWidget is 50% faster than grep.\n", { fileName: "README.md" });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /50%|no source|source/i);
});
