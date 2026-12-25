/** Red suite for ts-no-non-null-assertion: narrow instead of asserting non-null. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { tsNoNonNullAssertion } from "../_no-non-null-assertion.js";

const check = (code, fileName = "sample.ts") => tsNoNonNullAssertion.check(code, { helpers: GUARDRAIL_HELPERS, fileName });

test("ts-no-non-null-assertion passes checks, logical not and strings", () => {
  assert.equal(check('const name = user?.name ?? "";\n').pass, true);
  assert.equal(check('if (!value) { throw new Error("missing"); }\n').pass, true);
  assert.equal(check('const message = "panic!";\n').pass, true);
  assert.equal(check("if (value !== other) { return; }\n").pass, true);
  assert.match(check("const x = user!.name;", "sample.js").note, /skip/i);
});

test("ts-no-non-null-assertion rejects postfix non-null assertions", () => {
  for (const code of ["const name = user!.name;\n", "const first = items[0]!;\n", "const result = callback!();\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /non-null|!|assertion/iu);
    assert.match(result.suggestion, /narrow|check|guard/iu);
  }
});
