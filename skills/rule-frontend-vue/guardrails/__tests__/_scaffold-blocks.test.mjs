/** Scaffold pointer blocks stay under 60 lines and carry no See-also link; configuration is the template owner and stays exempt. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { extractScaffoldSection } from "@mcp/core/scaffold/_parser.js";

const POINTER_SKILLS = ["rule-frontend-angular", "rule-frontend-react", "rule-frontend-solidjs", "rule-frontend-svelte", "rule-frontend-vue", "rule-meta-astro"];

test("every pointer skill scaffold block is shorter than 60 lines and has no See-also link", () => {
  for (const skill of POINTER_SKILLS) {
    const content = readFileSync(`skills/${skill}/SKILL.md`, "utf8");
    const block = extractScaffoldSection(content);
    const lines = block.split("\n").length;

    assert.ok(block.length > 0, `${skill}: scaffold block must extract`);
    assert.ok(lines < 60, `${skill}: scaffold block has ${lines} lines, must be shorter than 60`);
    assert.doesNotMatch(block, /See also/iu, `${skill}: scaffold block must not contain a See-also link`);
    assert.doesNotMatch(block, /^##\s+Guardrails\b/mu, `${skill}: scaffold block must stop before Guardrails`);
  }
});

test("rule-styleguide-configuration is the template owner and is exempt from the 60-line pointer bound", () => {
  // Exemption reason: the configuration skill owns the real template block at EOF,
  // has no Guardrails heading, and the scaffold guardrails read its 242-line content.
  const content = readFileSync("skills/rule-styleguide-configuration/SKILL.md", "utf8");
  const block = extractScaffoldSection(content);

  assert.ok(block.split("\n").length > 60, "configuration keeps the full template block");
  assert.match(block, /### `\.prettierrc`/u, "configuration block keeps the scaffold templates");
  assert.doesNotMatch(block, /See also/iu, "configuration block carries no See-also link");
});
