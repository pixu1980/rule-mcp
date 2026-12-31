/** Red suite for platform-scaffold-heading: the scaffold heading must be parser-readable. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-web")?.guardrails ?? []).find((entry) => entry.id === "platform-scaffold-heading");
assert.ok(rule, "rule not found: platform-scaffold-heading");

const WEB = "skills/rule-platform-web/SKILL.md";
const check = (code) => rule.check(code, { fileName: WEB });

test("platform-scaffold-heading passes a parser-readable heading and pages without one", () => {
  assert.equal(check("## Project Scaffolding\n\n### package.json\n").pass, true);
  assert.equal(check("## Performance budgets\n\nMeasure LCP and INP.\n").pass, true);
});

test("platform-scaffold-heading rejects a scaffold heading the parser cannot read", () => {
  for (const code of ["# Scaffolding: Frontend Project Structure\n\nproject files\n", "## Scaffold block\n\nfiles\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /scaffold|heading|parser/iu);
    assert.match(result.suggestion, /## Project Scaffolding|parser/iu);
  }
});
