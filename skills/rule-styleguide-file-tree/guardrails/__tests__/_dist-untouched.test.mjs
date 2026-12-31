/** Red suite for file-tree-dist-untouched: dist/ and generated files are build output. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { fileTreeDistUntouched } from "../_dist-untouched.js";

const check = (code, fileName) => fileTreeDistUntouched.check(code, { fileName });

test("file-tree-dist-untouched passes source files and ordinary mentions of dist", () => {
  assert.equal(check("export const value = 1;\n", "src/components/TodoItem/_TodoItem.js").pass, true);
  assert.equal(check("// The bundler writes dist output from source.\nexport const value = 1;\n", "src/index.js").pass, true);
  assert.equal(check("// The parser is generated from the grammar at build time.\n", "src/parser.js").pass, true);
  assert.equal(check("/** A generated file carries the marker in its header. */\n", "src/owned.js").pass, true, "prose about a generated file is not a generated header");
});

test("file-tree-dist-untouched rejects files inside dist and generated headers", () => {
  for (const fileName of ["dist/index.js", "packages/web/dist/assets/index.js"]) {
    const result = check("export const value = 1;\n", fileName);
    assert.equal(result.pass, false, fileName);
    assert.match(result.detail.join(" "), /dist\//u);
    assert.match(result.suggestion, /source|generat/iu);
  }
  for (const code of ["/* GENERATED FILE - do not edit by hand. */\nexport const value = 1;\n", "// @generated\nexport const value = 1;\n"]) {
    const result = check(code, "src/generated-client.js");
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /generated|do not edit/iu);
  }
});
