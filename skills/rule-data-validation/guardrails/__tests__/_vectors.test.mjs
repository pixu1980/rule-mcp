/** Test vectors match the shared schemas; IBAN mod-97 and Luhn use known vectors. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  cardSchema,
  emailSchema,
  getPhoneSchema,
  ibanSchema,
  luhnValid,
  postalCodeSchemas,
  validateIban,
  validateItalianCodiceFiscale,
  vatSchemas,
} from "../../assets/templates/validation-schemas.ts";

const ROOT = "skills/rule-data-validation/assets/templates";
const vectors = JSON.parse(readFileSync(`${ROOT}/validation-vectors.json`, "utf8"));

test("every valid sample passes its schema and every invalid sample fails", () => {
  for (const value of vectors.email.valid) assert.ok(emailSchema.safeParse(value).success, `email valid rejected: ${value}`);
  for (const value of vectors.email.invalid) assert.equal(emailSchema.safeParse(value).success, false, `email invalid accepted: ${value}`);

  for (const [country, pair] of Object.entries(vectors.phone)) {
    const schema = getPhoneSchema(country);
    for (const value of pair.valid) assert.ok(schema.safeParse(value).success, `phone ${country} valid rejected: ${value}`);
    for (const value of pair.invalid) assert.equal(schema.safeParse(value).success, false, `phone ${country} invalid accepted: ${value}`);
  }
  for (const [country, pair] of Object.entries(vectors.postalCode)) {
    const schema = postalCodeSchemas[country];
    for (const value of pair.valid) assert.ok(schema.safeParse(value).success, `postal ${country} valid rejected: ${value}`);
    for (const value of pair.invalid) assert.equal(schema.safeParse(value).success, false, `postal ${country} invalid accepted: ${value}`);
  }
  for (const [country, pair] of Object.entries(vectors.vat)) {
    const schema = vatSchemas[country];
    for (const value of pair.valid) assert.ok(schema.safeParse(value).success, `vat ${country} valid rejected: ${value}`);
    for (const value of pair.invalid) assert.equal(schema.safeParse(value).success, false, `vat ${country} invalid accepted: ${value}`);
  }
  for (const value of vectors.iban.valid) assert.ok(ibanSchema.safeParse(value).success, `iban valid rejected: ${value}`);
  for (const value of vectors.iban.invalid) assert.equal(ibanSchema.safeParse(value).success, false, `iban invalid accepted: ${value}`);
  for (const value of vectors.card.valid) assert.ok(cardSchema.safeParse(value).success, `card valid rejected: ${value}`);
  for (const value of vectors.card.invalid) assert.equal(cardSchema.safeParse(value).success, false, `card invalid accepted: ${value}`);
  for (const value of vectors.taxId.IT.valid) assert.ok(validateItalianCodiceFiscale(value), `tax id valid rejected: ${value}`);
  for (const value of vectors.taxId.IT.invalid) assert.equal(validateItalianCodiceFiscale(value), false, `tax id invalid accepted: ${value}`);
});

test("IBAN mod-97 and Luhn match known vectors", () => {
  assert.equal(validateIban("GB82WEST12345698765432"), true);
  assert.equal(validateIban("GB82WEST12345698765433"), false);
  assert.equal(validateIban("DE89370400440532013000"), true);
  assert.equal(validateIban("DE89370400440532013001"), false);

  assert.equal(luhnValid("4532015112830366"), true);
  assert.equal(luhnValid("4532015112830367"), false);
  assert.equal(luhnValid("5555555555554444"), true);
  assert.equal(luhnValid("5555555555554443"), false);
});
