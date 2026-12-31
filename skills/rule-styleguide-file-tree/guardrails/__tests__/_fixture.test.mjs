/** The annotated file-tree fixture scans clean and satisfies the five new rules. */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import { scanFileTree } from "@mcp/core/file-tree/index.js";

import { ANNOTATED_FILE_TREE } from "../../../../scripts/__tests__/fixtures/file-tree-annotated.mjs";
import { GUARDRAILS } from "../index.js";

const NEW_RULES = new Set(["file-tree-single-html-entry", "file-tree-test-placement", "file-tree-dist-untouched", "file-tree-depth", "file-tree-orphan-stylesheet"]);

function writeTree(root, files) {
  for (const [relative, content] of Object.entries(files)) {
    const file = join(root, relative);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
}

test("the annotated tree fixture scans clean and passes the five new rules", () => {
  const root = mkdtempSync(join(tmpdir(), "rule-file-tree-fixture-"));
  const fileList = Object.keys(ANNOTATED_FILE_TREE);

  try {
    writeTree(root, ANNOTATED_FILE_TREE);

    const report = scanFileTree(root);

    assert.equal(report.pass, true, `annotated fixture must scan clean: ${JSON.stringify(report.issues)}`);
    assert.deepEqual(report.issues, []);
    assert.equal(report.stats.totalFiles, fileList.length, "every fixture file is counted");
    assert.equal(report.stats.totalDirs, 5, "the fixture directories are counted");

    for (const rule of GUARDRAILS.filter((entry) => NEW_RULES.has(entry.id))) {
      for (const path of fileList) {
        const result = rule.check(ANNOTATED_FILE_TREE[path], { fileName: path, fileList });
        assert.equal(result.pass, true, `${rule.id} must pass for ${path}: ${JSON.stringify(result.detail ?? [])}`);
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
