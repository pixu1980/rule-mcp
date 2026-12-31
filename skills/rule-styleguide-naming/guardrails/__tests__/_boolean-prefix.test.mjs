/** Red suite for naming-boolean-prefix: boolean bindings start with is/has/should/can. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { namingBooleanPrefix } from "../_boolean-prefix.js";

const check = (code, fileName = "src/app.js") => namingBooleanPrefix.check(code, { fileName });

test("naming-boolean-prefix passes prefixed booleans and non-boolean names", () => {
  assert.equal(check("const isOpen = true;\nconst hasPermission = false;\nconst shouldRender = true;\nconst canEdit = false;\n").pass, true);
  assert.equal(check("const open = getOpenState();\n").pass, true);
  assert.equal(check("const isLoading = true;\n").pass, true);
  assert.match(check("const open = true;", "README.md").note, /skip/i);
});

test("naming-boolean-prefix rejects boolean bindings with no prefix", () => {
  for (const code of ["const open = true;\n", "let visible = false;\n", "const loading: boolean = true;\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /boolean|prefix/iu);
    assert.match(result.suggestion, /is|has|should|can/iu);
  }
});
