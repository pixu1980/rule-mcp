/** Red suite for css-no-important: !important is banned in real CSS. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { cssNoImportant } from "../_no-important.js";

const check = (code, context = {}) => cssNoImportant.check(code, { helpers: GUARDRAIL_HELPERS, fileName: "component.css", ...context });

test("css-no-important passes ordinary CSS and comments", () => {
  assert.equal(check('[data-part="card"] { color: red; }').pass, true);
  assert.equal(check('/* Never use !important here */\n[data-part="card"] { padding: 1rem; }').pass, true);
  assert.match(check("export const x = 1;\n", { fileName: "sample.js" }).note, /skip/i);
});

test("css-no-important rejects !important", () => {
  const result = check('[data-part="card"] { color: red !important; }');

  assert.equal(result.pass, false);
  assert.equal(result.failCount, 1);
  assert.match(result.detail.join(" "), /!important/i);
  assert.match(result.suggestion, /important/i);
});
