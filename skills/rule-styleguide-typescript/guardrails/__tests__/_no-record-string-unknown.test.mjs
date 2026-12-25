/** Red suite for ts-no-record-string-unknown: Record<string, unknown> is not a default model. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { tsNoRecordStringUnknown } from "../_no-record-string-unknown.js";

const check = (code, fileName = "sample.ts") => tsNoRecordStringUnknown.check(code, { helpers: GUARDRAIL_HELPERS, fileName });

test("ts-no-record-string-unknown passes named interfaces and narrower records", () => {
  assert.equal(check("interface User { id: string; name: string }\n").pass, true);
  assert.equal(check("type Headers = Record<string, string>;\n").pass, true);
  assert.equal(check('const sample = "Record<string, unknown>";\n').pass, true);
  assert.match(check("type Data = Record<string, unknown>;", "sample.js").note, /skip/i);
});

test("ts-no-record-string-unknown rejects the broad default shape", () => {
  for (const code of ["type Data = Record<string, unknown>;\n", "function load(input: Record<string, unknown>) { return input; }\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /Record<string, unknown>|unknown/iu);
    assert.match(result.suggestion, /interface|named|broad|dynamic/iu);
  }
});
