/** Phase 2 red suite for bmad-expansion-current: BMAD expands to Breakthrough Method for Agile AI-Driven Development. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-method-bmad")?.guardrails ?? []).find((entry) => entry.id === "bmad-expansion-current");
assert.ok(rule, "rule not found: bmad-expansion-current");

const check = (code) => rule.check(code, {});
const skill = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8");

test("bmad-expansion-current rejects the retired Build More Architect Dreams expansion", () => {
  const report = check("The BMAD Method (Build More Architect Dreams) guides delivery.");

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Build More Architect Dreams/);
});

test("bmad-expansion-current passes the current expansion and the repository BMAD skill", () => {
  assert.equal(check("BMAD: Breakthrough Method for Agile AI-Driven Development.").pass, true);
  assert.equal(check(skill).pass, true, "skills/rule-method-bmad/SKILL.md must state the current expansion");
});
