/** Red suite for html-no-obsolete-elements: obsolete presentational elements are gone. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { htmlNoObsoleteElements } from "../_no-obsolete-elements.js";

const check = (code, fileName = "index.html") => htmlNoObsoleteElements.check(code, { fileName });

test("html-no-obsolete-elements passes current elements and skips non-markup", () => {
  assert.equal(check("<main><p><strong>Bold</strong> and <em>italic</em></p></main>").pass, true);
  assert.equal(check("const x = 1;", "src/app.js").pass, true);
  assert.equal(check('throw new Error("agent-commands requires --dir <dir>.");', "src/_targets.js").pass, true, "a quoted tag in JS is not markup");
  assert.match(check("<font>x</font>", "styles.css").note, /skip/i);
});

test("html-no-obsolete-elements rejects center, font, marquee and big (and other obsolete tags)", () => {
  for (const code of ["<center>Title</center>", '<font color="red">Text</font>', "<marquee>News</marquee>", "<big>Title</big>", "<tt>code</tt>", "<acronym>HTML</acronym>"]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /obsolete/iu);
    assert.match(result.suggestion, /center|font|marquee|big|replace/iu);
  }
});
