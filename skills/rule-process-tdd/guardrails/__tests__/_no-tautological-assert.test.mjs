/** Red suite for tdd-no-tautological-assert: an assertion on a literal proves nothing. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-tdd")?.guardrails ?? []).find((entry) => entry.id === "tdd-no-tautological-assert");
assert.ok(rule, "rule not found: tdd-no-tautological-assert");

const check = (code, fileName = "src/total.test.ts") => rule.check(code, { fileName });

test("tdd-no-tautological-assert rejects expect and assert on literals", () => {
  for (const code of [
    'test("x", () => {\n  expect(true).toBe(true);\n});\n',
    'test("x", () => {\n  expect(1).toEqual(1);\n});\n',
    'test("x", () => {\n  expect("a").toBe("a");\n});\n',
    'test("x", () => {\n  expect(true).toBeTruthy();\n});\n',
    'test("x", () => {\n  assert.equal(1, 1);\n});\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /literal/i);
  }
});

test("tdd-no-tautological-assert accepts computed subjects and structured literals", () => {
  for (const code of [
    'test("adds", () => {\n  expect(add(1, 2)).toBe(3);\n});\n',
    'test("flag", () => {\n  expect(flag).toBe(true);\n});\n',
    'test("shape", () => {\n  expect(result).toEqual({ ok: true });\n});\n',
    'test("loads", async () => {\n  await expect(load()).resolves.toBe(true);\n});\n',
  ]) {
    assert.equal(check(code).pass, true, code);
  }
  assert.match(check("expect(true).toBe(true);\n", "src/total.js").note, /skip/i);
});
