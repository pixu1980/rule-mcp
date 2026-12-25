/** Red suite for auth-reachable: an area router table lists every child skill. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-auth")?.guardrails ?? []).find((entry) => entry.id === "auth-reachable");
assert.ok(rule, "rule not found: auth-reachable");

const ROUTER = "skills/rule-platform/SKILL.md";
const AUTH = "skills/rule-platform-auth/SKILL.md";
const WEB = "skills/rule-platform-web/SKILL.md";
const fileList = [ROUTER, AUTH, WEB];
const check = (code, list = fileList) => rule.check(code, { fileName: ROUTER, fileList: list });
const table = (rows) => `## Available Skills\n\n| Skill | Platform |\n| --- | --- |\n${rows}\n`;

test("auth-reachable passes a router that lists every child", () => {
  assert.equal(check(table("| [rule-platform-auth](../rule-platform-auth/SKILL.md) | Auth |\n| [rule-platform-web](../rule-platform-web/SKILL.md) | Web |")).pass, true);
  assert.match(rule.check("## Skills\n", { fileName: ROUTER }).note, /skip/i);
  assert.equal(rule.check("Use rule-platform-auth.\n", { fileName: AUTH, fileList }).pass, true, "a non-router file is not checked");
});

test("auth-reachable rejects a skill missing from the router table", () => {
  const result = check(table("| [rule-platform-web](../rule-platform-web/SKILL.md) | Web |"));

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /rule-platform-auth|missing|reachable|router/iu);
  assert.match(result.suggestion, /router|row|link/iu);
});
