/** Red suite for md-no-trailing-spaces: no trailing whitespace beyond a hard break. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { mdNoTrailingSpaces } from "../_no-trailing-spaces.js";

const check = (code, fileName = "doc.md") => mdNoTrailingSpaces.check(code, { fileName });

test("md-no-trailing-spaces passes clean lines, hard breaks and fenced examples", () => {
  assert.equal(check("# Title\n\nClean line.\n").pass, true);
  assert.equal(check("Line one  \nLine two\n").pass, true);
  assert.equal(check("```md\nText \n```\n").pass, true);
  assert.match(check("Text \n", "notes.mdx").note, /skip/i);
});

test("md-no-trailing-spaces rejects single, triple, tab and blank-line trailing spaces", () => {
  for (const code of ["Text \n", "Text   \n", "Text\t\n", "Text\n   \n"]) {
    const result = check(code);

    assert.equal(result.pass, false, JSON.stringify(code));
    assert.match(result.detail.join(" "), /trailing|whitespace/iu);
    assert.match(result.suggestion, /trailing|hard break|whitespace/iu);
  }
});
