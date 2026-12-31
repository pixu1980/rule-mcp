/** Red suite for ts-union-over-enum: const enum needs a reasoned rule-mcp-allow waiver. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { tsUnionOverEnum } from "../_union-over-enum.js";

const check = (code) => tsUnionOverEnum.check(code, { helpers: GUARDRAIL_HELPERS, fileName: "status.ts" });

test("ts-union-over-enum passes a string union and a const enum with a reasoned waiver", () => {
  assert.equal(check('export type Status = "open" | "closed";\n').pass, true);
  assert.equal(check("// rule-mcp-allow: ts-union-over-enum -- legacy isolatedModules build\nconst enum Legacy { A = 1 }\n").pass, true);
  assert.equal(check("const enum Legacy { A = 1 } // rule-mcp-allow: ts-union-over-enum -- legacy build\n").pass, true);
});

test("ts-union-over-enum rejects enums and a waiver without a reason", () => {
  for (const code of [
    'export enum Status {\n  Open = "open",\n}\n',
    "const enum Legacy { A = 1 }\n",
    "// rule-mcp-allow: ts-union-over-enum --\nconst enum Legacy { A = 1 }\n",
    "// rule-mcp-allow: ts-union-over-enum -- legacy build\nexport enum Status { Open }\n",
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.suggestion, /union|waiver|rule-mcp-allow/iu);
  }
});
