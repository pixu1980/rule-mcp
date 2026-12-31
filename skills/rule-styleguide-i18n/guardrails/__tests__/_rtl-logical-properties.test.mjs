/** Red suite for i18n-rtl-logical-properties: UI CSS uses logical properties. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { i18nRtlLogicalProperties } from "../_rtl-logical-properties.js";

const check = (code, fileName = "src/styles.css") => i18nRtlLogicalProperties.check(code, { fileName });

test("i18n-rtl-logical-properties passes logical properties and comments", () => {
  assert.equal(check("[data-part='card'] { margin-inline-start: 1rem; padding-inline-end: 1rem; text-align: start; inset-inline-start: 0; }").pass, true);
  assert.equal(check("/* margin-left: 1rem; */ [data-part='card'] { margin-inline-start: 1rem; }").pass, true);
  assert.match(check("margin-left: 1rem;", "README.md").note, /skip/i);
});

test("i18n-rtl-logical-properties rejects physical margin, padding, text alignment and offsets", () => {
  for (const code of ["margin-left: 1rem;", "padding-right: 1rem;", "border-left: 1px solid;", "text-align: left;", "left: 0;"]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /margin-left|padding-right|border-left|text-align|left/iu);
    assert.match(result.suggestion, /inline-start|inline-end|start|logical/iu);
  }
});
