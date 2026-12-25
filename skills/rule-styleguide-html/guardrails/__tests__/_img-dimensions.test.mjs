/** Red suite for html-img-dimensions: every img reserves its space. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { htmlImgDimensions } from "../_img-dimensions.js";

const check = (code, fileName = "index.html") => htmlImgDimensions.check(code, { fileName });

test("html-img-dimensions passes images with dimensions or an aspect ratio", () => {
  assert.equal(check('<figure><img src="a.jpg" alt="A" width="640" height="360" /></figure>').pass, true);
  assert.equal(check('<img src="a.jpg" alt="A" style="aspect-ratio: 16 / 9" />').pass, true);
  assert.match(check('<img src="a.jpg" alt="A" />', "styles.css").note, /skip/i);
});

test("html-img-dimensions rejects images without width and height or aspect ratio", () => {
  for (const code of ['<img src="a.jpg" alt="A" />', '<img src="a.jpg" alt="A" width="640" />', '<img src="a.jpg" alt="A" height="360" />']) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /img|width|height|aspect/iu);
    assert.match(result.suggestion, /width|height|aspect/iu);
  }
});
