/** Red suite for naming-constants-upper-snake: top-level literal constants use UPPER_SNAKE_CASE. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { namingConstantsUpperSnake } from "../_constants-upper-snake.js";

const check = (code, fileName = "src/app.js") => namingConstantsUpperSnake.check(code, { fileName });

test("naming-constants-upper-snake passes UPPER_SNAKE constants and non-constant values", () => {
  assert.equal(check("const MAX_RETRIES = 3;\n").pass, true);
  assert.equal(check('const userName = "Alice";\n').pass, true);
  assert.equal(check("function load() { const maxRetries = 3; return maxRetries; }\n").pass, true, "local const is not a module constant");
  assert.match(check("const maxRetries = 3;", "README.md").note, /skip/i);
});

test("naming-constants-upper-snake rejects a module-level camelCase constant", () => {
  for (const code of ["const maxRetries = 3;\n", "export const timeout = 5000;\n", "const isEnabled = true;\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /UPPER_SNAKE|constant/iu);
    assert.match(result.suggestion, /UPPER_SNAKE/iu);
  }
});
