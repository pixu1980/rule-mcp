/** Every scaffold block in the catalog is shorter than its body and carries no See-also link. */
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { extractScaffoldSection } from "@mcp/core/scaffold/_parser.js";

const SKILLS = fileURLToPath(new URL("../../../../skills/", import.meta.url));
const AUDIT = [
  "rule-frontend-angular",
  "rule-frontend-react",
  "rule-frontend-solidjs",
  "rule-frontend-svelte",
  "rule-frontend-vue",
  "rule-meta-astro",
  "rule-styleguide-configuration",
];

test("every skill scaffold block stops at the block and never reaches See also", () => {
  const names = readdirSync(SKILLS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const found = [];

  for (const name of names) {
    let body;

    try {
      body = readFileSync(join(SKILLS, name, "SKILL.md"), "utf8");
    } catch {
      continue;
    }

    if (!body.includes("## Project Scaffolding")) {
      continue;
    }

    found.push(name);
    const section = extractScaffoldSection(body);

    assert.ok(section.length < body.length, `${name}: scaffold block must be shorter than the body`);
    assert.doesNotMatch(section, /## See also/u, `${name}: scaffold block must not contain See also`);
  }

  assert.deepEqual(found, AUDIT, "the audit list matches every skill carrying a scaffold block");
});
