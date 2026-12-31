/** TC39 proposal statuses named in the JavaScript skill match the recorded stages. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { TC39_STAGES } from "../../../../scripts/__tests__/fixtures/tc39-stages.mjs";

const skill = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8");

test("every proposal named in the skill has its stated TC39 stage", () => {
  assert.ok(skill.includes(TC39_STAGES.source), "the skill links the TC39 proposal list");

  for (const [name, stage] of Object.entries(TC39_STAGES.proposals)) {
    if (stage === "finished") {
      assert.ok(skill.includes(name), `${name} is listed as a finished feature`);
      continue;
    }

    const line = skill.split("\n").find((entry) => entry.includes(`**${name}**`));

    assert.ok(line, `${name} is named in the proposal status section`);
    assert.match(line, new RegExp(String.raw`Stage ${stage.replaceAll(".", String.raw`\.`)}`, "u"), `${name} must state Stage ${stage}`);
  }
});

test("active proposals are not presented as standardized", () => {
  for (const name of ["Decorators", "Signals"]) {
    const line = skill.split("\n").find((entry) => entry.includes(`**${name}**`));

    assert.ok(line);
    assert.doesNotMatch(line, /is standardized|standardized rather than/iu, `${name} is not standardized`);
    assert.match(line, /proposal/u);
  }

  const temporal = skill.split("\n").find((entry) => entry.includes("**Temporal**"));

  assert.match(temporal, /finished TC39 proposal/u);
});
