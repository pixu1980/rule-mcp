/** Red suite for mobile-test-runner: Expo and React Native projects use jest-expo, not Vitest. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-mobile")?.guardrails ?? []).find((entry) => entry.id === "mobile-test-runner");
assert.ok(rule, "rule not found: mobile-test-runner");

const PACKAGE = "package.json";
const APP = "app.json";
const check = (code, fileList = [PACKAGE, APP]) => rule.check(code, { fileName: PACKAGE, fileList });

test("mobile-test-runner passes jest-expo setups and non-native projects", () => {
  assert.equal(check('{\n  "scripts": {\n    "test": "jest"\n  }\n}\n').pass, true);
  assert.equal(check('{\n  "scripts": {\n    "test": "vitest run"\n  }\n}\n', [PACKAGE]).pass, true, "a non-native project may use Vitest");
  assert.match(rule.check('{ "scripts": { "test": "vitest run" } }', { fileName: PACKAGE }).note, /skip/i);
});

test("mobile-test-runner rejects Vitest inside an Expo or React Native project", () => {
  for (const code of ['{\n  "scripts": {\n    "test": "vitest run"\n  }\n}\n', 'import { defineConfig } from "vitest/config";\nexport default defineConfig({});\n']) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /vitest|expo|react-native|jest|native/iu);
    assert.match(result.suggestion, /jest|jest-expo|rule-process-tdd/iu);
  }
});
