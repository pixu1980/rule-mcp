/** Red suite for ts-no-unchecked-suppression: use @ts-expect-error with a reason. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { tsNoUncheckedSuppression } from "../_no-unchecked-suppression.js";

const check = (code, fileName = "sample.ts") => tsNoUncheckedSuppression.check(code, { helpers: GUARDRAIL_HELPERS, fileName });

test("ts-no-unchecked-suppression passes checked suppressions and string mentions", () => {
  assert.equal(check("// @ts-expect-error -- upstream type omits the field\nconst x = legacy();\n").pass, true);
  assert.equal(check('const marker = "@ts-ignore";\n').pass, true);
  assert.match(check("// @ts-ignore\nconst x = legacy();", "sample.js").note, /skip/i);
});

test("ts-no-unchecked-suppression rejects @ts-ignore and @ts-nocheck", () => {
  for (const code of ["// @ts-ignore\nconst x = legacy();\n", "// @ts-nocheck -- legacy module\nconst x = legacy();\n", "/* @ts-ignore */\nconst x = legacy();\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /suppression|@ts-ignore|@ts-nocheck|unchecked/iu);
    assert.match(result.suggestion, /@ts-expect-error|reason/iu);
  }
});
