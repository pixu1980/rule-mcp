/** Red suite for html-valid-nesting: lists contain li and p contains no block elements. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { htmlValidNesting } from "../_valid-nesting.js";

const check = (code, fileName = "index.html") => htmlValidNesting.check(code, { fileName });

test("html-valid-nesting passes valid lists and paragraphs, including component markup", () => {
  assert.equal(check("<main><p>Text</p><ul><li>One</li></ul></main>").pass, true);
  assert.equal(check("export const Vue = '<section><p>Text</p></section>';", "src/Card.jsx").pass, true);
  assert.match(check("<p>ok</p>", "styles.css").note, /skip/i);
});

test("html-valid-nesting rejects a block inside p and a list without li", () => {
  for (const [code, expected] of [
    ["<p><div>Block</div></p>", /p|block|div/iu],
    ["<p><ul><li>One</li></ul></p>", /p|block|ul/iu],
    ["<ul><a href='/'>Link</a></ul>", /ul|li/iu],
    ["<ol><span>One</span></ol>", /ol|li/iu],
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), expected);
    assert.match(result.suggestion, /li|block|p\b/iu);
  }
});
