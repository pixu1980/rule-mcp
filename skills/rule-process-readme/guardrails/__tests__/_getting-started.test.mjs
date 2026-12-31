/** Red suite for readme-getting-started: instructions do not defer to the reader. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-readme")?.guardrails ?? []).find((entry) => entry.id === "readme-getting-started");
assert.ok(rule, "rule not found: readme-getting-started");

test("readme-getting-started passes explicit commands and skips other documents", () => {
  const good = "# Widget\n\n## Getting started\n\nRun `pnpm install`, then set `PORT=3000` in `.env`.\n";
  assert.equal(rule.check(good, { fileName: "README.md" }).pass, true);
  assert.match(rule.check(good, { fileName: "docs/guide.md" }).note, /skip/i);
});

test("readme-getting-started rejects instructions that defer to the reader", () => {
  for (const line of ["Configure the client as needed.", "Set the appropriate environment variables before starting."]) {
    const report = rule.check(`# Widget\n\n## Getting started\n\n${line}\n`, { fileName: "README.md" });
    assert.equal(report.pass, false, `${line} must fail`);
    assert.match(report.detail.join(" "), /as needed|appropriate/iu);
  }
});
