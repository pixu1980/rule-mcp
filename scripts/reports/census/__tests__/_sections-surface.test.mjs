/** The skill catalog table reports the reviewed date column. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { skillCatalogSection } from "../_sections-surface.mjs";

test("the skill catalog table has a Reviewed column", () => {
  const out = skillCatalogSection({
    catalog: ["rule-platform-auth"],
    skillDirs: ["rule-platform-auth", "rule"],
    areas: new Map([["platform", ["rule-platform-auth"]]]),
  }).join("\n");

  assert.match(out, /\| Skill\s+\| Tool\s+\| Frameworks\s+\| Reviewed\s+\| Description\s+\|/);
  assert.match(out, /rule-platform-auth/);
});
