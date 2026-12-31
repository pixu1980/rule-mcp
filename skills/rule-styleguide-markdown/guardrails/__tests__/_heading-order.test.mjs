/** Red suite for md-heading-order: heading levels never skip. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { mdHeadingOrder } from "../_heading-order.js";

const check = (code, fileName = "doc.md") => mdHeadingOrder.check(code, { fileName });

test("md-heading-order passes incremental headings and ignores fenced examples", () => {
  assert.equal(check("# H1\n## H2\n### H3\n## Back\n").pass, true);
  assert.equal(check("## Starts at two\n### Three\n").pass, true);
  assert.equal(check("```md\n# H1\n### skipped example\n```\n\n# Real\n## Fine\n").pass, true);
  assert.match(check("# H1\n### Jump", "notes.mdx").note, /skip/i);
});

test("md-heading-order rejects a skipped heading level", () => {
  for (const code of ["# H1\n### H3\n", "## H2\n#### H4\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /skip|heading/iu);
    assert.match(result.suggestion, /increment|one level|heading/iu);
  }
});
