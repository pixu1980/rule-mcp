/** Red suite for file-tree-orphan-stylesheet: a component stylesheet has a component beside it. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { fileTreeOrphanStylesheet } from "../_orphan-stylesheet.js";

const check = (fileList, fileName = "src/components/Card/_Card.css") => fileTreeOrphanStylesheet.check("", { fileList, fileName });

test("file-tree-orphan-stylesheet skips without a file list and ignores non-component styles", () => {
  assert.match(check(undefined).note, /skip/i);
  assert.equal(check(["src/styles/_base.css", "src/components/Card/_Card.js", "src/components/Card/_Card.css"]).pass, true);
  assert.equal(check(["src/styles/index.css", "src/styles/_base.css"]).pass, true);
});

test("file-tree-orphan-stylesheet rejects a component stylesheet with no matching component", () => {
  const result = check(["src/components/Card/index.js", "src/components/Card/_Card.css"]);
  assert.equal(result.pass, false);
  assert.equal(result.failCount, 1);
  assert.match(result.detail.join(" "), /_Card\.css/u);
  assert.match(result.suggestion, /component|delete|create/iu);
});

test("file-tree-orphan-stylesheet accepts a sibling component of any supported extension", () => {
  for (const component of ["_Card.js", "_Card.jsx", "_Card.ts", "_Card.tsx", "_Card.vue", "_Card.svelte"]) {
    const files = [`src/components/Card/${component}`, "src/components/Card/_Card.css"];
    assert.equal(check(files).pass, true, component);
  }
});
