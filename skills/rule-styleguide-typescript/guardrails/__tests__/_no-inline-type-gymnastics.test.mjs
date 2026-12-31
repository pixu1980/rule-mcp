/** Red suite for ts-no-inline-type-gymnastics: keep application types boring. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { tsNoInlineTypeGymnastics } from "../_no-inline-type-gymnastics.js";

const check = (code, fileName = "sample.ts") => tsNoInlineTypeGymnastics.check(code, { helpers: GUARDRAIL_HELPERS, fileName });

test("ts-no-inline-type-gymnastics passes named types, one conditional and one mapped type", () => {
  assert.equal(check("type User = { id: string; name: string };\n").pass, true);
  assert.equal(check("type IsString<T> = T extends string ? true : false;\n").pass, true);
  assert.equal(check("type Flags<T> = { [K in keyof T]?: boolean };\n").pass, true);
  assert.match(check('type Nested<T> = T extends string ? T extends "a" ? 1 : 2 : 3;', "sample.js").note, /skip/i);
});

test("ts-no-inline-type-gymnastics rejects deeply nested conditional or mapped types", () => {
  for (const code of [
    'type Nested<T> = T extends string ? T extends "a" ? 1 : 2 : 3;\n',
    "type DeepPartial<T> = { [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P] };\n",
    "type DeepMap<T> = { [K in keyof T]: { [P in keyof T[K]]: T[K][P] } };\n",
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /nested|conditional|mapped|gymnastic/iu);
    assert.match(result.suggestion, /named|interface|simplify|domain/iu);
  }
});
