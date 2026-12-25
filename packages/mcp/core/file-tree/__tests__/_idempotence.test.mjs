/** The file-tree fix changes a drifted tree once and changes nothing on the second run. */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { test } from "node:test";

import { autoFixFileTree } from "../_fix.js";

function project(files) {
  const root = mkdtempSync(join(tmpdir(), "rule-file-tree-idempotence-"));

  for (const [relativePath, contents] of Object.entries(files)) {
    const file = join(root, relativePath);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, contents);
  }

  return root;
}

function snapshot(root) {
  const entries = [];

  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(full);
      } else {
        entries.push([relative(root, full), readFileSync(full, "utf8")]);
      }
    }
  };

  walk(root);

  return entries.sort(([left], [right]) => left.localeCompare(right));
}

test("a drifted tree is fixed once and a second fix run changes nothing", async () => {
  const root = project({
    "src/Button/Button.jsx": "export function Button() {}\n",
    "src/Card/index.js": "",
    "src/Card/_Card.jsx": "export function Card() {}\n",
    "src/Card/_Orphan.css": '[data-part="orphan"] { color: red; }\n',
  });

  try {
    const first = await autoFixFileTree(root, { dryRun: false });
    const afterFirst = snapshot(root);

    assert.equal(first.ok, true, `first fix must succeed: ${JSON.stringify(first.errors)}`);
    assert.ok(first.fixed.length > 0, "the first run repairs the fixable drift");
    assert.deepEqual(
      first.remaining.map((issue) => issue.type),
      ["orphan-css"],
      "the orphan stylesheet stays a report",
    );

    const second = await autoFixFileTree(root, { dryRun: false });

    assert.equal(second.ok, true, `second fix must succeed: ${JSON.stringify(second.errors)}`);
    assert.deepEqual(second.fixed, [], "the second run finds nothing to repair");
    assert.deepEqual(
      second.remaining.map((issue) => issue.type),
      ["orphan-css"],
      "the unfixable issue remains reported without a guess",
    );
    assert.deepEqual(snapshot(root), afterFirst, "the second run writes no byte");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
