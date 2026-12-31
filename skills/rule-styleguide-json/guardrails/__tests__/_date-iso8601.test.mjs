/** Red suite for json-date-iso8601: *At fields are ISO 8601 UTC timestamps. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { jsonDateIso8601 } from "../_date-iso8601.js";

const check = (code, fileName = "data.json") => jsonDateIso8601.check(code, { fileName });

test("json-date-iso8601 passes UTC timestamps, nested timestamps, null and no date fields", () => {
  assert.equal(check('{"createdAt":"2026-01-19T10:15:00Z","id":"a"}\n').pass, true);
  assert.equal(check('{"deletedAt":null,"updatedAt":"2026-01-19T10:15:00.250Z"}\n').pass, true);
  assert.equal(check('{"events":[{"at":"2026-01-19T10:15:00Z"}]}\n').pass, true);
  assert.equal(check('{"id":"a","count":2}\n').pass, true);
  assert.equal(check('{"properties":{"createdAt":{"type":"string"}}}\n', "order.schema.json").pass, true, "JSON Schema property definitions are not data timestamps");
  assert.match(check('{"createdAt":"bad"}', "README.md").note, /skip/i);
});

test("json-date-iso8601 rejects non-ISO and non-UTC *At values", () => {
  for (const [code, expected] of [
    ['{"createdAt":"19/01/2026"}\n', /createdAt|ISO 8601/iu],
    ['{"updatedAt":"2026-01-19 10:15:00"}\n', /updatedAt|ISO 8601/iu],
    ['{"generatedAt":1768816500}\n', /generatedAt|ISO 8601/iu],
    ['{"events":[{"createdAt":"2026-01-19T10:15:00+02:00"}]}\n', /events.*createdAt|ISO 8601/iu],
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), expected);
    assert.match(result.suggestion, /ISO 8601|Z/u);
  }
});
