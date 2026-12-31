/** Red suite for json-schema-present: a declared contract carries $schema. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { jsonSchemaPresent } from "../_schema-present.js";

const check = (code, fileName = "data.json") => jsonSchemaPresent.check(code, { fileName });

test("json-schema-present passes contracts with $schema and ordinary JSON", () => {
  assert.equal(check('{"$schema":"./user.schema.json","schemaVersion":1,"id":"u1"}\n').pass, true);
  assert.equal(check('{"id":"a","type":"widget"}\n').pass, true, "ordinary data is not a declared contract");
  assert.equal(check('{"$schema":"https://json-schema.org/draft/2020-12/schema"}\n', "user.schema.json").pass, true);
  assert.match(check('{"schemaVersion":1}', "README.md").note, /skip/i);
});

test("json-schema-present rejects a declared contract with no $schema", () => {
  for (const [code, fileName] of [
    ['{"schemaVersion":1,"id":"u1"}\n', "data.json"],
    ['{"id":"u1"}\n', "user.contract.json"],
    ['{"id":"u1"}\n', "user.schema.json"],
    ['{"schemaVersion":1}\n', "settings.jsonc"],
  ]) {
    const result = check(code, fileName);
    assert.equal(result.pass, false, `${fileName}: ${code}`);
    assert.match(result.detail.join(" "), /\$schema|contract/iu);
    assert.match(result.suggestion, /\$schema/u);
  }
});
