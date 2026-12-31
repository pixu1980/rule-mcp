/** Red suite for testing-expo-exception-linked: the Expo exception names mobile-test-runner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "testing-expo-exception-linked");
assert.ok(rule, "rule not found: testing-expo-exception-linked");
const check = (code, fileName = "skills/rule-devops-testing/SKILL.md") => rule.check(code, { fileName });
test("testing-expo-exception-linked rejects an unlinked Expo exception", () => {
  const report = check("Jest remains the exception for Expo and React Native apps.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /mobile-test-runner/i);
});
test("testing-expo-exception-linked accepts the linked exception and skips other files or non-mentions", () => {
  assert.equal(check("Jest remains the exception for Expo apps; see the `mobile-test-runner` rule.\n").pass, true);
  assert.equal(check("Vitest is the default runner.\n").pass, true);
  assert.match(check("Expo uses jest.", "README.md").note, /skip/i);
});
