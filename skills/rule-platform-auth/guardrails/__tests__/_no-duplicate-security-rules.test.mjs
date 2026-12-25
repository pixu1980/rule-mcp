/** Red suite for auth-no-duplicate-security-rules: strategy and lifecycle rules stay with their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-auth")?.guardrails ?? []).find((entry) => entry.id === "auth-no-duplicate-security-rules");
assert.ok(rule, "rule not found: auth-no-duplicate-security-rules");

const AUTH = "skills/rule-platform-auth/SKILL.md";
const SECURITY = "skills/rule-backend-security/SKILL.md";
const check = (code, fileName = SECURITY) => rule.check(code, { fileName });

test("auth-no-duplicate-security-rules passes each owner's own rules and links", () => {
  assert.equal(check("Use rule-platform-auth for the protocol choice; this skill owns verification, revocation and logout.\n", SECURITY).pass, true);
  assert.equal(check("Sessions versus JWTs is a strategy choice; set HttpOnly and SameSite, and use double-submit CSRF.\n", AUTH).pass, true);
  assert.equal(
    check("See rule-backend-security for verification, revocation, logout, reset and step-up.\n", AUTH).pass,
    true,
    "a pointer line may name the owner's lifecycle steps",
  );
  assert.equal(check("See rule-platform-auth for sessions vs JWTs and PKCE.\n", SECURITY).pass, true, "a pointer line may name the owner's protocols");
  assert.match(check("Unrelated prose.\n", "docs/notes.md").note, /skip/i);
});

test("auth-no-duplicate-security-rules rejects restated rules outside the owner", () => {
  const backend = check("Compare sessions versus JWTs, set HttpOnly and SameSite cookies, and use double-submit CSRF.\n", SECURITY);
  const auth = check("JWT verification and revocation are lifecycle steps; implement logout and password reset.\n", AUTH);

  assert.equal(backend.pass, false);
  assert.match(backend.detail.join(" "), /duplicate|strategy|HttpOnly|CSRF|owner/iu);
  assert.match(backend.suggestion, /rule-platform-auth|owner|link/iu);
  assert.equal(auth.pass, false);
  assert.match(auth.detail.join(" "), /duplicate|lifecycle|verification|revocation|owner/iu);
  assert.match(auth.suggestion, /rule-backend-security|owner|link/iu);
});
