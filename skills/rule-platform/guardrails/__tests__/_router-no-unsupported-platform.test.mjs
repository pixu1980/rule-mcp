/** Red suite for router-no-unsupported-platform: Named platforms have a serving skill. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform")?.guardrails ?? []).find((entry) => entry.id === "router-no-unsupported-platform");
assert.ok(rule, "rule not found: router-no-unsupported-platform");
const FILE_LIST = [
  "skills/rule-platform/SKILL.md",
  "skills/rule-platform-auth/SKILL.md",
  "skills/rule-platform-desktop/SKILL.md",
  "skills/rule-platform-library/SKILL.md",
  "skills/rule-platform-mobile/SKILL.md",
  "skills/rule-platform-web/SKILL.md",
];
const BAD =
  "---\nname: rule-platform\ndescription: Use when building platform-specific projects. Covers vr headsets.\ntags:\n  - platform\n  - vr\n  - index\n---\n\n# rule-platform\n";
const GOOD =
  "---\nname: rule-platform\ndescription: Use when building platform-specific projects. Covers desktop, mobile (Expo and React Native), auth, library and web.\ntags:\n  - platform\n  - index\n---\n\n# rule-platform\n";
const check = (code, fileName = "skills/rule-platform/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-no-unsupported-platform rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /unsupported|platform|vr/i);
});
test("router-no-unsupported-platform accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
