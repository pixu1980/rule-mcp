/** Red suite for css-layer-order: named cascade layers declare their order. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { cssLayerOrder } from "../_layer-order.js";

const check = (code, context = {}) => cssLayerOrder.check(code, { helpers: GUARDRAIL_HELPERS, fileName: "component.css", ...context });

test("css-layer-order passes an explicit order before its blocks and no-layer CSS", () => {
  const good = `@layer base, components, utilities;
@layer base { :root { --ink: black; } }
@layer components { [data-part="card"] { color: var(--ink); } }`;
  assert.equal(check(good).pass, true);
  assert.equal(check('[data-part="card"] { color: black; }').pass, true);
  assert.match(check("const css = 'a { color: red; }';\n", { fileName: "sample.js" }).note, /skip/i);
});

test("css-layer-order rejects a layer block with no explicit order", () => {
  for (const [code, expected] of [
    ['@layer components { [data-part="card"] { color: black; } }', /order|components/u],
    ['@layer base, components;\n@layer utilities { [data-part="card"] { color: black; } }', /utilities/u],
    ['@layer base { [data-part="card"] { color: black; } }\n@layer base, components;', /base|order/u],
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), expected);
    assert.match(result.suggestion, /@layer/u);
  }
});
