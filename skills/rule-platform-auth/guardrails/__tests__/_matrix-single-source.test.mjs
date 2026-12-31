/** Red suite for auth-matrix-single-source: the archetype matrix lives once in the body. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-auth")?.guardrails ?? []).find((entry) => entry.id === "auth-matrix-single-source");
assert.ok(rule, "rule not found: auth-matrix-single-source");

const AUTH = "skills/rule-platform-auth/SKILL.md";
const REF = "skills/rule-platform-auth/references/sessions.md";
const matrix = "| Archetype | Recommendation |\n| --- | --- |\n| SPA | Sessions in HttpOnly cookie |\n";
const check = (code, fileName = AUTH) => rule.check(code, { fileName });

test("auth-matrix-single-source passes one matrix in the body and unrelated reference tables", () => {
  assert.equal(check(matrix).pass, true);
  assert.equal(check("| Option | Trade-off |\n| --- | --- |\n| Session | Revocation |\n", REF).pass, true);
});

test("auth-matrix-single-source rejects a restated matrix in a reference or a second table", () => {
  const reference = check(matrix, REF);
  const duplicate = check(`${matrix}\n${matrix}`);

  assert.equal(reference.pass, false);
  assert.match(reference.detail.join(" "), /matrix|reference|restate|archetype/iu);
  assert.match(reference.suggestion, /body|single source|reference/iu);
  assert.equal(duplicate.pass, false);
  assert.match(duplicate.detail.join(" "), /matrix|second|duplicate/iu);
});
