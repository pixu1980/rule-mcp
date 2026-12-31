/** The six JS semantic rules are enabled as errors in the repository ESLint config. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { ESLint } from "eslint";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const RULES = ["no-var", "no-with", "no-eval", "no-new-wrappers", "prefer-rest-params", "no-extend-native"];

function severity(rule) {
  return Array.isArray(rule) ? rule[0] : rule;
}

test("the repository ESLint config enables the six JS semantic core rules as errors", async () => {
  const eslint = new ESLint({ cwd: ROOT, overrideConfigFile: join(ROOT, "eslint.config.mjs") });
  const config = await eslint.calculateConfigForFile(join(ROOT, "src", "sample.js"));

  for (const id of RULES) {
    assert.equal(severity(config.rules[id]), 2, `${id} must be an error`);
  }

  const skill = readFileSync(join(ROOT, "skills", "rule-toolchain-eslint", "SKILL.md"), "utf8");

  for (const id of RULES) {
    assert.match(skill, new RegExp(`\`${id}\``, "u"), `rule-toolchain-eslint must document ${id}`);
  }
});
