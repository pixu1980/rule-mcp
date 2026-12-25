/** Red suite for css-unit-system: font sizes and spacing use relative units. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { cssUnitSystem } from "../_unit-system.js";

const check = (code, context = {}) => cssUnitSystem.check(code, { helpers: GUARDRAIL_HELPERS, fileName: "component.css", ...context });

test("css-unit-system passes relative typography and spacing, and px borders", () => {
  const good = `[data-part="card"] {
    border: 1px solid red;
    font-size: 1rem;
    margin: 0.5rem;
    padding: 1rem;
    gap: 1rem;
    width: 12px;
  }`;
  assert.equal(check(good).pass, true);
  assert.equal(check('/* padding: 8px is an example only */\n[data-part="card"] { gap: 1rem; }').pass, true);
});

test("css-unit-system rejects px for font sizes and spacing", () => {
  for (const [code, expected] of [
    ['[data-part="card"] { font-size: 16px; }', /font-size/u],
    ['[data-part="card"] { margin: 8px; }', /margin/u],
    ['[data-part="card"] { padding: 4px 8px; }', /padding/u],
    ['[data-part="card"] { gap: 2px; }', /gap/u],
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), expected);
    assert.match(result.suggestion, /rem|em|relative/i);
  }
  assert.match(check("const value = '8px';\n", { fileName: "sample.js" }).note, /skip/i);
});
