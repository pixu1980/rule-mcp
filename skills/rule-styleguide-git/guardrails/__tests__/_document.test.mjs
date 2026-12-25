/** The documented git commit rule agrees with core/commit/_rule.js. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { COMMIT_TYPES, SUBJECT_PATTERN } from "@mcp/core/commit/_rule.js";

const skill = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8");

test("the documented commit types and commitlint enum match core/_rule.js", () => {
  const section = skill.slice(skill.indexOf("## Commit types"), skill.indexOf("## Commit scope"));
  const documented = [...section.matchAll(/^\|\s*`([a-z]+)`\s*\|/gmu)].map((match) => match[1]);

  assert.deepEqual([...documented].sort(), [...COMMIT_TYPES].sort(), "the Commit types table matches COMMIT_TYPES");

  const commitlint = skill.slice(skill.indexOf("2. **Husky + commitlint**"));
  const enumMatch = commitlint.match(/"type-enum": \[2, "always", \[([^\]]+)\]\]/u);

  assert.ok(enumMatch, "the commitlint example carries a type-enum list");
  const documentedEnum = [...enumMatch[1].matchAll(/"([a-z]+)"/gu)].map((match) => match[1]);

  assert.deepEqual(documentedEnum, COMMIT_TYPES, "the commitlint type-enum matches COMMIT_TYPES");
});

test("the documented subject shape and mandatory free scope match SUBJECT_PATTERN", () => {
  assert.match(skill, /<type>\(<scope>\): <imperative subject>/u, "the format line is present");
  assert.match(skill, /"scope-empty": \[2, "never"\]/u, "the commitlint example requires the scope");
  assert.doesNotMatch(skill, /scope-enum/u, "no closed scope enum remains");
  for (const example of ["feat(skills): add naming", "fix(api)!: replace the authentication API"]) {
    assert.match(example, SUBJECT_PATTERN, `${example} is accepted by core/_rule.js`);
  }
  assert.equal(SUBJECT_PATTERN.test("docs: missing scope"), false);
});
