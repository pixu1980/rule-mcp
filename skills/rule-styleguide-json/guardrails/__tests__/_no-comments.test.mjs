/** Red suite for json-no-comments: a .json file never carries comments. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { jsonNoComments } from "../_no-comments.js";

const check = (code, fileName = "data.json") => jsonNoComments.check(code, { fileName });

test("json-no-comments passes strings containing comment markers and JSONC files", () => {
  assert.equal(check('{"url":"https://example.com","text":"/* not a comment */"}\n').pass, true);
  assert.equal(check('{\n  // allowed in JSONC\n  "id": "a"\n}\n', "settings.jsonc").pass, true);
  assert.match(check("// comment\n{}", "README.md").note, /skip/i);
});

test("json-no-comments rejects line and block comments in .json", () => {
  for (const [code, expected] of [
    ['{\n  // explain this value\n  "id": "a"\n}\n', /comment|line/iu],
    ['{\n  /* block comment */ "id": "a"\n}\n', /comment|block/iu],
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), expected);
    assert.match(result.suggestion, /delete|remove|\.jsonc/iu);
  }
});
