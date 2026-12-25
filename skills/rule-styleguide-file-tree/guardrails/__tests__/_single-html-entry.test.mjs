/** Red suite for file-tree-single-html-entry: only one index.html under src/. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { fileTreeSingleHtmlEntry } from "../_single-html-entry.js";

const check = (fileList) => fileTreeSingleHtmlEntry.check("", { fileList });

test("file-tree-single-html-entry skips when no file list is available", () => {
  const result = check(undefined);
  assert.equal(result.pass, true);
  assert.match(result.note, /skip/i);
});

test("file-tree-single-html-entry passes one src entry and ignores files outside src", () => {
  assert.equal(check(["src/index.html", "src/components/TodoItem/index.js"]).pass, true);
  assert.equal(check(["src/index.html", "public/index.html"]).pass, true);
  assert.equal(check(["packages/web/src/index.html"]).pass, true);
});

test("file-tree-single-html-entry rejects more than one index.html under src", () => {
  const result = check(["src/index.html", "src/pages/index.html", "public/index.html"]);
  assert.equal(result.pass, false);
  assert.equal(result.failCount, 1);
  assert.match(result.detail.join(" "), /src\/pages\/index\.html/u);
  assert.match(result.suggestion, /one|single/i);
});
