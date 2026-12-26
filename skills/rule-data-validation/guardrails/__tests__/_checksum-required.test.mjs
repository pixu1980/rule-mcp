/** Red suite for validation-checksum-required: IBAN/VAT/card patterns include checksums. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-validation")?.guardrails ?? []).find((entry) => entry.id === "validation-checksum-required");
assert.ok(rule, "rule not found: validation-checksum-required");
const check = (code, fileName = "src/validation/forms.ts") => rule.check(code, { fileName });
test("validation-checksum-required rejects IBAN and card patterns without checksum steps", () => {
  for (const code of ["export const ibanSchema = z.string().regex(/^[A-Z]{2}\\d{2}[A-Z0-9]{11,30}$/);\n", "export const cardSchema = z.string().regex(/^4\\d{12,18}$/);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /IBAN|card|checksum|mod-97|luhn/i);
  }
});
test("validation-checksum-required accepts mod-97 and Luhn checks and skips docs", () => {
  assert.equal(
    check("export function validateIban(v: string) { return v.length > 0 && mod97(v) === 1; }\nexport const ibanSchema = z.string().refine(validateIban);\n").pass,
    true,
  );
  assert.equal(check("export function luhnValid(v: string) { return v.length > 0 && sum % 10 === 0; }\nexport const cardSchema = z.string().refine(luhnValid);\n").pass, true);
  assert.match(check("export const ibanSchema = z.string().regex(/^[A-Z]{2}\\d{2}/);\n", "README.md").note, /skip/i);
});
