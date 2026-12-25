/** The naming fixture tree is checked name by name, and the skill has no Italian prose. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import test from "node:test";

import { NAMING_TREE } from "../../../../scripts/__tests__/fixtures/naming-tree.mjs";
import { fileNaming } from "../_file-naming.js";
import { GUARDRAILS } from "../index.js";

const skill = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8");
const ITALIAN =
  /\b(?:unico|prefisso|componenti|cartella|globali|contenitore|sibling di|barrel principale|stili|dei|delle|della|nel|nella|sono|essere|questo|questa|contenuto|eccetto|ogni|senza|solo)\b/iu;

test("the naming fixture tree is checked name by name", () => {
  const paths = NAMING_TREE.map((entry) => entry.path);

  assert.ok(paths.includes("src/components/TodoItem/_TodoItem.js"), "component folder present");
  assert.ok(paths.includes("src/helpers/_formatDate.js"), "helper folder present");
  assert.ok(
    paths.some((path) => path.includes("/__tests__/")),
    "test folder present",
  );

  for (const entry of NAMING_TREE) {
    for (const rule of GUARDRAILS) {
      const fileName = rule.id === "file-naming" ? basename(entry.path) : entry.path;
      const result = rule.check(entry.code, { fileName, isComponent: entry.isComponent === true });

      assert.equal(result.pass, true, `${rule.id} must pass for ${entry.path}: ${JSON.stringify(result.detail ?? [])}`);
    }
  }

  const component = NAMING_TREE.find((entry) => entry.role === "component");

  assert.equal(fileNaming.check(component.code, { fileName: "_TodoItem.js", isComponent: true }).pass, true, "the component name passes the existing file-naming rule");
});

test("the naming skill carries no Italian prose", () => {
  const match = ITALIAN.exec(skill);

  assert.equal(match, null, `Italian word found in rule-styleguide-naming/SKILL.md: ${match?.[0] ?? ""}`);
});
