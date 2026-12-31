/** Red suite for dockerignore-hardening: .dockerignore keeps secrets and build residue out. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-docker")?.guardrails ?? []).find((entry) => entry.id === "dockerignore-hardening");
assert.ok(rule, "rule not found: dockerignore-hardening");
const check = (code, fileName = ".dockerignore") => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("dockerignore-hardening rejects a weak ignore file", () => {
  const report = check("node_modules/\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /\.env|\.git|ignored|pattern/i);
});
test("dockerignore-hardening accepts the hardened list and skips other files", () => {
  assert.equal(check("node_modules/\ndist/\ncoverage/\n.git/\n.env*\n!.env.example\n*.log\n.DS_Store\n").pass, true);
  assert.match(check("node_modules/\n", "Dockerfile").note, /skip/i);
});
