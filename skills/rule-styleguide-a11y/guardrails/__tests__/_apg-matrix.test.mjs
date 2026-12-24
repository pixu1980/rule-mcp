/** The APG matrix and every guide table stay in graph: 30 patterns, one guide each. */
import { strict as assert } from "node:assert";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const REFERENCES = fileURLToPath(new URL("../../references/", import.meta.url));
const MATRIX = readFileSync(join(REFERENCES, "guide-apg-matrix.md"), "utf8");

function rows(markdown, expectedColumns) {
  return markdown
    .split("\n")
    .filter((line) => line.startsWith("|") && !/^\|\s*-/u.test(line))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    )
    .filter((cells) => cells.length === expectedColumns && cells[0] !== "APG pattern");
}

function matrixRows() {
  return rows(MATRIX, 4).map(([pattern, native, guide, verdict]) => ({ pattern, native, guide, verdict }));
}

test("the APG matrix lists all 30 patterns exactly once", () => {
  const entries = matrixRows();
  const patterns = entries.map((entry) => entry.pattern);

  assert.equal(entries.length, 30);
  assert.equal(new Set(patterns).size, 30);
  assert.ok(patterns.includes("Accordion") && patterns.includes("Window splitter"));
  assert.deepEqual(matrixRows().filter((entry) => entry.verdict === "ARIA needed").length > 0, true);
});

test("every guide named in the matrix exists and names its patterns", () => {
  for (const entry of matrixRows()) {
    if (entry.guide === "SKILL section 4") {
      continue;
    }

    const file = join(REFERENCES, `guide-${entry.guide}.md`);

    assert.ok(existsSync(file), `missing guide ${entry.guide}`);

    const guideRows = rows(readFileSync(file, "utf8"), 3).map(([pattern, native, verdict]) => ({ pattern, native, verdict }));
    const row = guideRows.find((candidate) => candidate.pattern === entry.pattern);

    assert.ok(row, `${entry.guide} does not name pattern ${entry.pattern}`);
    assert.equal(row.native, entry.native, `${entry.guide} native-first answer for ${entry.pattern}`);
    assert.equal(row.verdict, entry.verdict, `${entry.guide} verdict for ${entry.pattern}`);
  }
});

test("every reference guide carries an APG table", () => {
  const guides = readdirSync(REFERENCES).filter((name) => name.startsWith("guide-") && name !== "guide-apg-matrix.md");

  for (const name of guides) {
    const body = readFileSync(join(REFERENCES, name), "utf8");
    assert.match(body, /^\| APG pattern\s+\| Native first\s+\| Verdict\s+\|$/mu, `${name} has no APG table`);
  }
});
