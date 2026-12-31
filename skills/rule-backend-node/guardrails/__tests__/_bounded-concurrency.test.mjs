/** Red suite for bounded-concurrency (backlog): fan-out uses a concurrency limit. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "bounded-concurrency");
assert.ok(rule, "rule not found: bounded-concurrency");
const check = (code, fileName = "src/jobs/fanout.ts") => rule.check(code, { fileName });
test("bounded-concurrency rejects unbounded Promise.all over a map", () => {
  const report = check("const results = await Promise.all(ids.map((id) => fetchOne(id)));\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /concurrency|limit|unbounded|Promise\.all/i);
});
test("bounded-concurrency accepts a limiter and skips docs", () => {
  assert.equal(check("const results = await runWithLimit(ids, 10, (id) => fetchOne(id));\n").pass, true);
  assert.match(check("await Promise.all(ids.map((id) => fetchOne(id)));\n", "README.md").note, /skip/i);
});
