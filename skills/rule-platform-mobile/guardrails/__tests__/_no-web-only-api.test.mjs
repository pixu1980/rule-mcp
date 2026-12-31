/** Red suite for mobile-no-web-only-api: browser-only APIs need a native guard. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-mobile")?.guardrails ?? []).find((entry) => entry.id === "mobile-no-web-only-api");
assert.ok(rule, "rule not found: mobile-no-web-only-api");

const SCREEN = "src/screen.tsx";
const check = (code, fileName = SCREEN) => rule.check(code, { fileName });

test("mobile-no-web-only-api passes guarded browser APIs and non-source files", () => {
  assert.equal(check('if (Platform.OS === "web") {\n  localStorage.getItem("token");\n}\n').pass, true);
  assert.equal(check('const title = typeof document !== "undefined" ? document.title : "";\n').pass, true);
  assert.match(check('localStorage.getItem("token");\n', "README.md").note, /skip/i);
});

test("mobile-no-web-only-api rejects unguarded browser-only APIs", () => {
  for (const code of ['const token = localStorage.getItem("token");\n', 'window.location.href = "/home";\n', 'document.querySelector("#root");\n']) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /browser-only|web-only|guard|localStorage|window|document/iu);
    assert.match(result.suggestion, /Platform\.OS|native guard|typeof window|guard/iu);
  }
});
