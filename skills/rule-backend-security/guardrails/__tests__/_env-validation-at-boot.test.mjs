/** Red suite for env-validation-at-boot: JWT_SECRET is read without schema validation. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "env-validation-at-boot");
assert.ok(rule, "rule not found: env-validation-at-boot");
const check = (code, fileName = "src/config.ts") => rule.check(code, { fileName });
test("env-validation-at-boot rejects the violating sample", () => {
  const report = check("const secret = process.env.JWT_SECRET;\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /env|validat|boot|schema/i);
});
test("env-validation-at-boot accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const envSchema = z.object({ JWT_SECRET: z.string().min(32) });\nconst env = envSchema.parse(process.env);\n").pass, true);
  assert.match(check("const secret = process.env.JWT_SECRET;\n", "README.md").note, /skip/i);
});
