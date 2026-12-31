/** Red suite for i18n-no-hardcoded-strings: visible markup text comes from a key. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { i18nNoHardcodedStrings } from "../_no-hardcoded-strings.js";

const check = (code, fileName = "src/App.jsx") => i18nNoHardcodedStrings.check(code, { fileName });

test("i18n-no-hardcoded-strings passes translated text and key expressions", () => {
  assert.equal(check('<button type="button">{t("form.submit")}</button>').pass, true);
  assert.equal(check('<button type="button">{{ $t("form.submit") }}</button>', "src/App.vue").pass, true);
  assert.equal(check('<button type="button">{$t("form.submit")}</button>', "src/App.svelte").pass, true);
  assert.equal(check('<div data-part="card">{t("card.title")}</div>').pass, true);
  assert.match(check("<p>Hello</p>", "README.md").note, /skip/i);
});

test("i18n-no-hardcoded-strings rejects literal text in markup", () => {
  for (const [code, fileName] of [
    ['<button type="button">Submit</button>', "src/App.jsx"],
    ["<h1>Welcome home</h1>", "src/App.tsx"],
    ["<p>Hello {name}</p>", "src/App.jsx"],
    ['<span role="status">Saved</span>', "public/page.html"],
  ]) {
    const result = check(code, fileName);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /hardcoded|literal|text/iu);
    assert.match(result.suggestion, /t\(|key|translation/iu);
  }
});

test("i18n-no-hardcoded-strings ignores script blocks whose closing tag has trailing whitespace", () => {
  assert.equal(check('<script>const label = "Hello";</script ><button type="button">{t("submit")}</button>').pass, true);
});
