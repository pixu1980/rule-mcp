/** Red suite for css-nesting-depth: selectors nest at most two levels deep. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { cssNestingDepth } from "../_nesting-depth.js";

const check = (code, context = {}) => cssNestingDepth.check(code, { helpers: GUARDRAIL_HELPERS, fileName: "component.css", ...context });

test("css-nesting-depth passes two nested levels and non-selector at-rules", () => {
  const good = `[data-part="card"] {
    color: var(--ink);
    [data-part="header"] {
      [data-part="title"] { font-weight: bold; }
    }
  }`;
  const media = `@media (width >= 40rem) {
    [data-part="card"] { color: var(--ink); }
  }`;
  assert.equal(check(good).pass, true);
  assert.equal(check(media).pass, true);
  assert.match(check("const x = 1;\n", { fileName: "sample.js" }).note, /skip/i);
});

test("css-nesting-depth rejects a selector nested past depth two", () => {
  const bad = `[data-part="card"] {
    [data-part="header"] {
      [data-part="title"] {
        [data-part="caption"] { color: var(--muted); }
      }
    }
  }`;
  const result = check(bad);

  assert.equal(result.pass, false);
  assert.match(result.detail.join(" "), /depth|nested/i);
  assert.match(result.suggestion, /flatten|nest/u);
});
