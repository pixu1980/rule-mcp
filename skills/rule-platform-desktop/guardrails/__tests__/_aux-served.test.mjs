/** Red suite for desktop-aux-served: an auxiliary file is served or declared in the body. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-desktop")?.guardrails ?? []).find((entry) => entry.id === "desktop-aux-served");
assert.ok(rule, "rule not found: desktop-aux-served");

const SKILL = "skills/rule-platform-desktop/SKILL.md";
const REFERENCE = "skills/rule-platform-desktop/references/decision-matrix.md";
const AUX = "skills/rule-platform-desktop/checklists/decision-matrix.md";
const check = (code, fileList) => rule.check(code, { fileName: SKILL, fileList });

test("desktop-aux-served passes served references and skills with no auxiliary files", () => {
  assert.equal(check("See [decision matrix](references/decision-matrix.md).\n", [SKILL, REFERENCE]).pass, true);
  assert.equal(check("# Desktop\n\nNo auxiliary files.\n", [SKILL]).pass, true);
});

test("desktop-aux-served rejects an unserved undeclared auxiliary file", () => {
  const result = check("# Desktop\n\nNo auxiliary file is declared in the body.\n", [SKILL, AUX]);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /aux|unserved|declare|decision-matrix/iu);
  assert.match(result.suggestion, /references\/|declare|serve|move/iu);
  assert.match(rule.check("# Desktop\n", { fileName: SKILL }).note, /skip/i);
});
