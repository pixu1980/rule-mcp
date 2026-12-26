/** Validation templates ship parseable vectors and the shared schema module. */
import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const ROOT = "skills/rule-data-validation/assets/templates";

test("validation vectors parse and carry valid and invalid samples", () => {
  const vectors = JSON.parse(readFileSync(`${ROOT}/validation-vectors.json`, "utf8"));
  for (const domain of ["email", "phone", "postalCode", "vat", "iban", "card", "taxId"]) {
    assert.ok(vectors[domain], `missing domain ${domain}`);
  }
  assert.ok(vectors.iban.valid.length >= 1 && vectors.iban.invalid.length >= 1);
  assert.ok(vectors.card.valid.length >= 1 && vectors.card.invalid.length >= 1);
  for (const country of Object.keys(vectors.phone)) {
    assert.ok(vectors.phone[country].valid.length >= 1 && vectors.phone[country].invalid.length >= 1);
  }
});

test("validation schema template exists and exports checksum checks", () => {
  const file = `${ROOT}/validation-schemas.ts`;
  assert.ok(existsSync(file), "validation-schemas.ts must exist");
  const text = readFileSync(file, "utf8");
  assert.match(text, /export function validateIban/u);
  assert.match(text, /export function luhnValid/u);
  assert.match(text, /export const emailSchema/u);
});
