/** Red suite for file-tree-test-placement: tests live under __tests__/. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { fileTreeTestPlacement } from "../_test-placement.js";

const check = (fileName, code = "export const value = 1;\n") => fileTreeTestPlacement.check(code, { fileName });

test("file-tree-test-placement passes tests inside __tests__ and ordinary source files", () => {
  assert.equal(check("src/components/TodoItem/__tests__/_TodoItem.test.js").pass, true);
  assert.equal(check("src/utils/__tests__/format.spec.ts").pass, true);
  assert.equal(check("src/components/TodoItem/_TodoItem.js").pass, true);
  assert.equal(check("scripts/run.mjs").pass, true);
});

test("file-tree-test-placement rejects test files outside __tests__", () => {
  for (const fileName of ["src/components/TodoItem/_TodoItem.test.js", "tests/helper.test.mjs", "_root.spec.tsx"]) {
    const result = check(fileName);
    assert.equal(result.pass, false, fileName);
    assert.match(result.detail.join(" "), new RegExp(fileName.replaceAll(".", String.raw`\.`), "u"));
    assert.match(result.suggestion, /__tests__/u);
  }
});
