/** Every kind of file-tree drift is named at least once in one scan report. */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { scanFileTree } from "../_scan.js";

function project(files) {
  const root = mkdtempSync(join(tmpdir(), "rule-file-tree-report-"));

  for (const [relativePath, contents] of Object.entries(files)) {
    const file = join(root, relativePath);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, contents);
  }

  return root;
}

const ALL_ISSUE_TYPES = ["bare-file", "empty-barrel", "missing-barrel", "orphan-css", "wrong-prefix"];

test("the report names every kind of file-tree drift", () => {
  const root = project({
    "src/Button/Button.jsx": "export function Button() {}\n",
    "src/Card.jsx": "export function Card() {}\n",
    "src/Panel/index.js": "",
    "src/Panel/_Widget.css": '[data-part="widget"] { color: black; }\n',
  });

  try {
    const report = scanFileTree(root);

    assert.equal(report.pass, false);
    assert.deepEqual([...new Set(report.issues.map((issue) => issue.type))].sort(), ALL_ISSUE_TYPES, "every known drift kind appears at least once");
    assert.ok(
      report.issues.every((issue) => issue.message.length > 0 && typeof issue.path === "string"),
      "every reported issue carries a message and a path",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
