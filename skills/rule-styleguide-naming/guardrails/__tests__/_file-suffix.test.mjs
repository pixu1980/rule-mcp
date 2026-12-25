/** Red suite for naming-file-suffix: component file suffixes come from the list. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { namingFileSuffix } from "../_file-suffix.js";

const check = (fileName, code = "export const value = 1;\n") => namingFileSuffix.check(code, { fileName });

test("naming-file-suffix passes listed suffixes, tests and non-component files", () => {
  for (const fileName of [
    "src/components/TodoItem/_TodoItem.js",
    "src/components/TodoItem/_TodoItem.css",
    "src/components/TodoItem/_TodoItem.consts.js",
    "src/components/TodoItem/_TodoItem.helpers.js",
    "src/components/TodoItem/_TodoItem.types.ts",
    "src/components/TodoItem/__tests__/_TodoItem.test.js",
    "src/helpers/_formatDate.js",
  ]) {
    assert.equal(check(fileName).pass, true, fileName);
  }
  assert.match(check("src/app.js").note, /skip/i);
  assert.match(check("README.md").note, /skip/i);
});

test("naming-file-suffix rejects a component suffix outside the table", () => {
  for (const fileName of ["src/components/TodoItem/_TodoItem.v2.js", "src/components/TodoItem/_TodoItem.data.js", "src/components/TodoItem/_TodoItem.module.css"]) {
    const result = check(fileName);

    assert.equal(result.pass, false, fileName);
    assert.match(result.detail.join(" "), /suffix|\.v2|\.data|\.module/iu);
    assert.match(result.suggestion, /consts|helpers|types|suffix/iu);
  }
});
