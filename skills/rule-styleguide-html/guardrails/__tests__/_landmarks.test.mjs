/** Red suite for html-landmarks: a page has main and navigation landmarks. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { htmlLandmarks } from "../_landmarks.js";

const check = (code, fileName = "index.html") => htmlLandmarks.check(code, { fileName });

test("html-landmarks passes pages with main and nav landmarks", () => {
  assert.equal(check("<html><body><nav><a href='/'>Home</a></nav><main>Content</main></body></html>").pass, true);
  assert.equal(check('<div role="navigation">Nav</div><div role="main">Content</div>').pass, true);
  assert.match(check("<main>ok</main>", "src/Card.jsx").note, /skip/i);
});

test("html-landmarks rejects a page with no main or no navigation landmark", () => {
  for (const code of ["<main>Content</main>", "<nav>Nav</nav>", "<header>Title</header><section>Body</section>"]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /main|nav/iu);
    assert.match(result.suggestion, /main|nav/iu);
  }
});
