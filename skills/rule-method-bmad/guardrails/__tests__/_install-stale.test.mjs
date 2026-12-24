/** Phase 2 red suite for bmad-install-stale: install instructions name a channel and avoid the retired package command. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-method-bmad")?.guardrails ?? []).find((entry) => entry.id === "bmad-install-stale");
assert.ok(rule, "rule not found: bmad-install-stale");

const check = (code) => rule.check(code, {});
const skill = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8");

test("bmad-install-stale rejects the retired npm install command and a channel-less instruction", () => {
  assert.equal(check("Run npm i -g bmad-method to install.").pass, false);
  assert.equal(check("Run npx bmad-method install.  ").pass, false);
});

test("bmad-install-stale passes dated stable and preview instructions and the repository BMAD skill", () => {
  assert.equal(check("Stable v6 (2026-10-21): npx bmad-method install").pass, true);
  assert.equal(check("Preview v7 (2026-10-21): npx skills add bmad-code-org/BMAD-METHOD").pass, true);
  assert.equal(check(skill).pass, true, "skills/rule-method-bmad/SKILL.md install block must name stable and preview");
});
