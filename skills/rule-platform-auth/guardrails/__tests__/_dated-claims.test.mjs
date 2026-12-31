/** Red suite for auth-dated-claims: a year in prose carries a named source nearby. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-auth")?.guardrails ?? []).find((entry) => entry.id === "auth-dated-claims");
assert.ok(rule, "rule not found: auth-dated-claims");

const AUTH = "skills/rule-platform-auth/SKILL.md";
const check = (code) => rule.check(code, { fileName: AUTH });

test("auth-dated-claims passes sourced years and undated prose", () => {
  assert.equal(check("RFC 9700 (January 2025) sets the session baseline.\n").pass, true);
  assert.equal(check("Source: OWASP cheat sheet\nThe 2026 guidance recommends sessions.\n").pass, true);
  assert.equal(check("### Current State (2026)\n\n- **NCSC (April 2026)** sets the direction.\n").pass, true);
  assert.equal(check("Sessions are a good default for server-rendered apps.\n").pass, true);
});

test("auth-dated-claims validates the reviewed date when the parser exposes it", () => {
  const bad = rule.check("Sessions are a good default.\n", { fileName: AUTH, metadata: { reviewed: "2026-13-99" } });
  const good = rule.check("Sessions are a good default.\n", { fileName: AUTH, metadata: { reviewed: "2025-01-15" } });

  assert.equal(bad.pass, false);
  assert.match(bad.detail.join(" "), /reviewed|date/iu);
  assert.equal(good.pass, true);
});

test("auth-dated-claims rejects a year-stamped claim without a nearby source", () => {
  for (const code of ["The most defensible 2026 default is a managed provider.\n", "Choose the right strategy in 2025.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /year|2026|2025|source|dated/iu);
    assert.match(result.suggestion, /source|citation|RFC|OWASP|remove the year/iu);
  }
});
