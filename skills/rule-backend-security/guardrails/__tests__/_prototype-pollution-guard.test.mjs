/** Red suite for prototype-pollution-guard: Object.assign merges raw request body into a normal object. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "prototype-pollution-guard");
assert.ok(rule, "rule not found: prototype-pollution-guard");
const check = (code, fileName = "src/config/merge.ts") => rule.check(code, { fileName });
test("prototype-pollution-guard rejects the violating sample", () => {
  const report = check("Object.assign(target, req.body);\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /prototype|pollution|merge|proto/i);
});
test("prototype-pollution-guard accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const safe = Object.assign(Object.create(null), pickAllowed(req.body));\n").pass, true);
  assert.match(check("Object.assign(target, req.body);\n", "README.md").note, /skip/i);
});
