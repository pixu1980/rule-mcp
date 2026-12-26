/** Red suite for ssrf-allowlist: fetch uses a user-controlled URL with no allowlist. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "ssrf-allowlist");
assert.ok(rule, "rule not found: ssrf-allowlist");
const check = (code, fileName = "src/routes/fetch.ts") => rule.check(code, { fileName });
test("ssrf-allowlist rejects the violating sample", () => {
  const report = check("const response = await fetch(req.query.url);\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /ssrf|allowlist|host|url/i);
});
test("ssrf-allowlist accepts a clean sample and skips non-matching files", () => {
  assert.equal(
    check('const target = new URL(req.query.url);\nif (!ALLOWED_HOSTS.has(target.hostname)) throw new Error("blocked");\nconst response = await fetch(target);\n').pass,
    true,
  );
  assert.match(check("const response = await fetch(req.query.url);\n", "README.md").note, /skip/i);
});
