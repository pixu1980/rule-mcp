/** Red suite for testing-single-runner: one runner unless it is the Expo exception. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "testing-single-runner");
assert.ok(rule, "rule not found: testing-single-runner");
const check = (code, fileName = "package.json") => rule.check(code, { fileName });
test("testing-single-runner rejects jest, mocha or jasmine as a second runner", () => {
  for (const code of ['{ "devDependencies": { "jest": "^30.0.0" } }\n', '{ "devDependencies": { "mocha": "^11.0.0" } }\n', '{ "devDependencies": { "jasmine": "^5.0.0" } }\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /runner|jest|mocha|jasmine/i);
  }
});
test("testing-single-runner accepts vitest, the Expo exception and skips non-configs", () => {
  assert.equal(check('{ "devDependencies": { "vitest": "^5.0.0" } }\n').pass, true);
  assert.equal(check('{ "dependencies": { "expo": "^54.0.0" }, "devDependencies": { "jest-expo": "^54.0.0" } }\n').pass, true);
  assert.match(check("jest", "README.md").note, /skip/i);
});
