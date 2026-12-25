/** Red suite for md-single-h1: a Markdown document has one level-one heading. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { mdSingleH1 } from "../_single-h1.js";

const check = (code, fileName = "doc.md") => mdSingleH1.check(code, { fileName });

test("md-single-h1 passes one title, ignores code fences and frontmatter comments", () => {
  assert.equal(check("# Title\n\n## Section\n\n### Sub\n").pass, true);
  assert.equal(check("```md\n# Not a heading\n```\n\n# Real\n").pass, true);
  assert.equal(check("---\ntitle: X\n# yaml comment\n---\n\n# Real\n").pass, true);
  assert.match(check("# Title\n# Second", "notes.mdx").note, /skip/i);
});

test("md-single-h1 rejects more than one level-one heading", () => {
  const result = check("# One\n\n## Section\n\n# Two\n");

  assert.equal(result.pass, false);
  assert.equal(result.failCount, 2);
  assert.match(result.detail.join(" "), /level-one|h1/iu);
  assert.match(result.suggestion, /one.*#|single/iu);
});
