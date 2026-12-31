/** Lock test: the documented type table in SKILL.md matches SECTION_FOR_TYPE. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { SECTION_FOR_TYPE } from "../../../../scripts/build/changelog/_sections.mjs";

function documentedMapping() {
  const lines = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8").split("\n");
  const start = lines.findIndex((line) => line.trim() === "## Which commit types earn a changelog entry");

  assert.ok(start >= 0, "SKILL.md must keep the commit-type table section");

  const mapping = {};

  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];

    if (line.startsWith("## ")) {
      break;
    }

    if (!line.startsWith("|")) {
      continue;
    }

    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    const types = [...cells[0].matchAll(/`([^`]+)`/gu)].map((match) => match[1]);
    const sectionName = /no entry/iu.test(cells[1]) ? null : cells[1];

    for (const type of types) {
      mapping[type] = sectionName;
    }
  }

  return mapping;
}

test("the changelog skill type table matches SECTION_FOR_TYPE", () => {
  assert.deepEqual(documentedMapping(), SECTION_FOR_TYPE);
});
