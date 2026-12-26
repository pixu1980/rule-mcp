/** Red suite for obs-span-versioning: spans carry service and deployment version attributes. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "obs-span-versioning");
assert.ok(rule, "rule not found: obs-span-versioning");
const check = (code, fileName = "src/services/checkout.js") => rule.check(code, { fileName });
test("obs-span-versioning rejects spans with no service/deployment version", () => {
  const report = check('const span = tracer.startSpan("checkout");\nspan.setAttribute("prompt.version", promptVersion);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /service.version|deployment|span version/i);
});
test("obs-span-versioning accepts versioned spans and skips non-code", () => {
  assert.equal(
    check('const span = tracer.startSpan("checkout");\nspan.setAttribute("service.version", serviceVersion);\nspan.setAttribute("deployment.sha", commitSha);\n').pass,
    true,
  );
  assert.match(check('const span = tracer.startSpan("checkout");\n', "README.md").note, /skip/i);
});
