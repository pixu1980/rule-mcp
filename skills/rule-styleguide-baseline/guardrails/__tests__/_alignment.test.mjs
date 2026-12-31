/** Alignment fixture: the skill keeps the public Baseline state names, window and browser set. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { BASELINE_ALIGNMENT } from "../../../../scripts/__tests__/fixtures/baseline-alignment.mjs";

const skill = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8");

test("the skill pins the three Baseline states in the public vocabulary", () => {
  const section = skill.split("## The three Baseline states")[1]?.split("\n## ")[0] ?? "";
  const rows = [...section.matchAll(/^\| \*\*([^*]+)\*\*/gmu)].map((match) => match[1].trim().toLowerCase());

  assert.deepEqual(rows, BASELINE_ALIGNMENT.states);
});

test("the skill pins the 2.5-year window, the browser set and the MDN source", () => {
  assert.match(skill, new RegExp(`at least ${BASELINE_ALIGNMENT.windowYears} years`, "u"));
  assert.match(skill, /Chrome,\s+Edge,\s+Firefox\s+and\s+Safari/u);
  for (const browser of BASELINE_ALIGNMENT.browsers) {
    assert.ok(skill.includes(browser), `missing ${browser}`);
  }
  assert.ok(skill.includes(BASELINE_ALIGNMENT.source));
});
