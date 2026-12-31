/** Red suite for tdd-no-mocked-subject: a test does not mock the module it imports as its subject. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-tdd")?.guardrails ?? []).find((entry) => entry.id === "tdd-no-mocked-subject");
assert.ok(rule, "rule not found: tdd-no-mocked-subject");

const check = (code, fileName = "src/charge.test.ts") => rule.check(code, { fileName });

test("tdd-no-mocked-subject rejects vi.mock and jest.mock on an imported module", () => {
  for (const code of [
    'import { charge } from "./charge.js";\nvi.mock("./charge.js");\ntest("charges", () => { expect(charge(1)).toBe(1); });\n',
    'import { charge } from "./charge";\njest.mock("./charge");\ntest("charges", () => { expect(charge(1)).toBe(1); });\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /mock/i);
  }
});

test("tdd-no-mocked-subject accepts mocking a dependency and files without mocks", () => {
  for (const code of [
    'import { charge } from "./charge.js";\nvi.mock("./db.js");\ntest("charges", () => { expect(charge(1)).toBe(1); });\n',
    'import { charge } from "./charge.js";\ntest("charges", () => { expect(charge(1)).toBe(1); });\n',
  ]) {
    assert.equal(check(code).pass, true, code);
  }
  assert.match(check('vi.mock("./charge.js");\n', "src/charge.js").note, /skip/i);
});
