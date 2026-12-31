/** Red suite for naming-no-type-prefix: types and interfaces carry no I/T prefix. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { namingNoTypePrefix } from "../_no-type-prefix.js";

const check = (code, fileName = "src/types.ts") => namingNoTypePrefix.check(code, { fileName });

test("naming-no-type-prefix passes normal type names", () => {
  assert.equal(check("interface User { id: string; }\ntype Todo = { title: string };\n").pass, true);
  assert.equal(check("interface Item { id: string; }\ntype Tree = { children: Tree[] };\n").pass, true);
  assert.match(check("interface IUser { id: string; }", "README.md").note, /skip/i);
});

test("naming-no-type-prefix rejects IUser and TUser prefixes", () => {
  for (const [code, expected] of [
    ["interface IUser { id: string; }\n", /IUser/iu],
    ["type TUser = { id: string };\n", /TUser/iu],
    ["interface IConfig { url: string; }\n", /IConfig/iu],
  ]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), expected);
    assert.match(result.suggestion, /prefix|remove|User|Config/iu);
  }
});
