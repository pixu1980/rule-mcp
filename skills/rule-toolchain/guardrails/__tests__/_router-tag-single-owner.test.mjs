/** Red suite for router-tag-single-owner: Subject tags have a single owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain")?.guardrails ?? []).find((entry) => entry.id === "router-tag-single-owner");
assert.ok(rule, "rule not found: router-tag-single-owner");
const FILE_LIST = [
  "skills/rule-toolchain/SKILL.md",
  "skills/rule-toolchain-biome/SKILL.md",
  "skills/rule-toolchain-electron/SKILL.md",
  "skills/rule-toolchain-eslint/SKILL.md",
  "skills/rule-toolchain-husky/SKILL.md",
  "skills/rule-toolchain-parcel/SKILL.md",
  "skills/rule-toolchain-pnpm/SKILL.md",
  "skills/rule-toolchain-rspack/SKILL.md",
  "skills/rule-toolchain-tauri/SKILL.md",
  "skills/rule-toolchain-turborepo/SKILL.md",
  "skills/rule-toolchain-vite/SKILL.md",
];
const BAD = "---\nname: rule-toolchain\ntags:\n  - toolchain\n  - vite\n  - biome\n  - index\n---\n\n# rule-toolchain\n";
const GOOD = "---\nname: rule-toolchain\ntags:\n  - build\n  - index\n---\n\n# rule-toolchain\n";
const check = (code, fileName = "skills/rule-toolchain/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-tag-single-owner rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tag|owner|claim/i);
});
test("router-tag-single-owner accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
