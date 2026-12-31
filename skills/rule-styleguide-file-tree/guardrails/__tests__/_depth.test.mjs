/** Red suite for file-tree-depth: folders stay at or above the agreed depth. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { fileTreeDepth } from "../_depth.js";

const check = (fileName) => fileTreeDepth.check("", { fileName });

test("file-tree-depth passes folders at or above four directories below src", () => {
  assert.equal(check("src/components/TodoItem/_TodoItem.js").pass, true);
  assert.equal(check("src/components/TodoItem/__tests__/_TodoItem.test.js").pass, true);
  assert.equal(check("src/features/todo/components/TodoItem/_TodoItem.js").pass, true);
  assert.equal(check("packages/ui/src/components/TodoItem/_TodoItem.js").pass, true);
});

test("file-tree-depth rejects folders nested more than four directories below src", () => {
  const result = check("src/features/todo/components/TodoItem/__tests__/_TodoItem.test.js");
  assert.equal(result.pass, false);
  assert.equal(result.failCount, 1);
  assert.match(result.detail.join(" "), /5|four/u);
  assert.match(result.suggestion, /flatten|depth|folder/iu);
});
