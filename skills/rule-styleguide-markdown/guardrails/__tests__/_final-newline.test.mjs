/** Red suite for md-final-newline: a Markdown file ends with a newline. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { mdFinalNewline } from "../_final-newline.js";

const check = (code, fileName = "doc.md") => mdFinalNewline.check(code, { fileName });

test("md-final-newline passes files ending in newline", () => {
  assert.equal(check("# Title\n").pass, true);
  assert.equal(check("# Title\r\n").pass, true);
  assert.match(check("# Title", "notes.mdx").note, /skip/i);
});

test("md-final-newline rejects a file with no final newline", () => {
  const result = check("# Title");

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /final newline|ends/iu);
  assert.match(result.suggestion, /newline/iu);
});
