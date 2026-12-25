/** Red suite for json-valid: .json parses strictly and .jsonc with its dialect. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { jsonValid } from "../_valid.js";

const check = (code, fileName = "data.json") => jsonValid.check(code, { fileName });

test("json-valid passes valid JSON and JSONC text", () => {
  assert.equal(check('{"id":"a","count":2}\n').pass, true);
  assert.equal(check('{\n  // a config comment\n  "id": "a",\n}\n', "settings.jsonc").pass, true);
  assert.match(check("{ not json", "README.md").note, /skip/i);
});

test("json-valid rejects broken JSON and broken JSONC", () => {
  for (const [code, fileName] of [
    ['{"id":}', "data.json"],
    ['{\n  // comments are not JSON\n  "id": "a"\n}\n', "data.json"],
    ['{"id": "a"', "settings.jsonc"],
  ]) {
    const result = check(code, fileName);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /JSON|parse|syntax/iu);
    assert.match(result.suggestion, /valid JSON|syntax|JSONC/iu);
  }
});
