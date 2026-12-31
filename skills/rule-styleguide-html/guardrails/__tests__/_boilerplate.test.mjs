/** Red suite for html-boilerplate: a page has doctype, charset, viewport and title. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { htmlBoilerplate } from "../_boilerplate.js";
import { withoutComments } from "../_html.js";

const DOC = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Page title</title>
  </head>
  <body><main>Content</main></body>
</html>`;

const check = (code, fileName = "index.html") => htmlBoilerplate.check(code, { fileName });

test("html-boilerplate passes a complete document and ignores lang", () => {
  assert.equal(check(DOC).pass, true);
  assert.equal(check(DOC.replace(' lang="en"', ""), "index.html").pass, true, "lang is owned by a11y-html-lang");
  assert.equal(
    check('<!doctype html><html><head><meta content="width=device-width" name="viewport"><meta charset="UTF-8"><title>Thing</title></head><body></body></html>').pass,
    true,
    "attribute order and case do not matter",
  );
  assert.match(check("<main></main>", "src/app.js").note, /skip/i);
});

test("html-boilerplate rejects a page missing doctype, charset, viewport or title", () => {
  for (const [label, code] of [
    ["doctype", DOC.replace("<!DOCTYPE html>", "")],
    ["charset", DOC.replace('<meta charset="utf-8" />', "")],
    ["viewport", DOC.replace('<meta name="viewport" content="width=device-width" />', "")],
    ["title", DOC.replace("<title>Page title</title>", "")],
    ["empty title", DOC.replace("<title>Page title</title>", "<title>   </title>")],
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, label);
    assert.match(result.detail.join(" "), new RegExp(label === "empty title" ? "title" : label, "iu"));
    assert.match(result.suggestion, /doctype|charset|viewport|title/iu);
  }
});

test("withoutComments removes nested and reconstructed comment openers", () => {
  assert.equal(withoutComments("<!<!-- -->--text"), "text");
  assert.doesNotMatch(withoutComments("<!--<!-- inner --> --> visible"), /<!--/u);
});
