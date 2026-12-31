/** Red suite for json-no-trailing-comma: no comma before a closing brace or bracket. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { jsonNoTrailingComma } from "../_no-trailing-comma.js";

const check = (code, fileName = "data.json") => jsonNoTrailingComma.check(code, { fileName });

test("json-no-trailing-comma passes valid JSON and ignores commas inside strings", () => {
  assert.equal(check('{"items":[1,2],"text":",}"}\n').pass, true);
  assert.equal(check('{"required":["schemaVersion","id","createdAt","amountMinor","currency"]}\n').pass, true, "the comma before a string is not a trailing comma");
  assert.equal(check('{\n  // config\n  "items": [1, 2]\n}\n', "settings.jsonc").pass, true);
  assert.match(check('{"a":1,}', "README.md").note, /skip/i);
});

test("json-no-trailing-comma rejects trailing commas in .json and .jsonc", () => {
  for (const [code, fileName] of [
    ['{"id":"a",}\n', "data.json"],
    ['{\n  "items": [1, 2,]\n}\n', "data.json"],
    ['{\n  "id": "a", // note\n}\n', "settings.jsonc"],
  ]) {
    const result = check(code, fileName);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /trailing comma/iu);
    assert.match(result.suggestion, /Remove the trailing comma/iu);
  }
});
