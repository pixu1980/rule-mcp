/** Red suite for i18n-no-string-concat: a message is one key, not concatenated parts. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { i18nNoStringConcat } from "../_no-string-concat.js";

const check = (code, fileName = "src/App.jsx") => i18nNoStringConcat.check(code, { fileName });

test("i18n-no-string-concat passes a key with placeholders and plain URL or class templates", () => {
  assert.equal(check('const message = t("cart.summary", { count });').pass, true);
  assert.equal(check("const path = `/users/${id}`;").pass, true);
  assert.equal(check("const cls = `btn-${size}`;").pass, true);
  assert.equal(check('const url = "https://" + host;').pass, true);
  assert.match(check('const msg = "Delete " + name;', "README.md").note, /skip/i);
});

test("i18n-no-string-concat rejects a sentence built with + or a template", () => {
  for (const code of [
    'const message = "Delete " + name + "?";',
    'const message = t("cart.you_have") + count + t("cart.items_in_cart");',
    "const message = `Hello ${name}, welcome`;",
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /concat|template|message/iu);
    assert.match(result.suggestion, /t\(|key|placeholder|ICU/iu);
  }
});
