/** Scaffold end-to-end, configuration dedupe and repository .gitattributes checks. */
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { SCAFFOLD_GUARDRAILS } from "../../guardrails/_scaffold.js";
import { extractScaffoldSection, extractSingleScaffoldFile } from "../_parser.js";

const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const SKILL = readFileSync(new URL("../../../../../skills/rule-styleguide-configuration/SKILL.md", import.meta.url), "utf8");
const SECTION = extractScaffoldSection(SKILL);
const FILES = [...SECTION.matchAll(/^### `([^`]+)`$/gmu)].map((match) => match[1]);
const RULE_FOR_FILE = {
  ".prettierrc": "scaffold-prettierrc",
  ".nvmrc": "scaffold-nvmrc",
  ".npmrc": "scaffold-npmrc",
  ".editorconfig": "scaffold-editorconfig",
  ".gitignore": "scaffold-gitignore",
  ".gitattributes": "scaffold-gitattributes",
  ".env.example": "scaffold-env-example",
  "eslint.config.mjs": "scaffold-eslint.config.mjs",
  "tsconfig.json": "scaffold-tsconfig.json",
  "jsconfig.json": "scaffold-jsconfig.json",
};

test("the scaffold end-to-end produces every promised file with valid minimum content", () => {
  for (const file of [
    ".prettierrc",
    ".nvmrc",
    ".npmrc",
    ".editorconfig",
    ".gitignore",
    ".gitattributes",
    ".env.example",
    "eslint.config.mjs",
    "tsconfig.json",
    "jsconfig.json",
    "SECURITY.md",
    "SUPPORT.md",
    ".github/FUNDING.yml",
    ".github/CODEOWNERS",
    ".gitmessage",
    ".git-blame-ignore-revs",
    ".node-version",
  ]) {
    assert.ok(FILES.includes(file), `promised file missing from scaffolds: ${file}`);
    const result = extractSingleScaffoldFile(SECTION, file);
    assert.equal(result.isError, undefined, `${file} extracts`);
    assert.ok(result.content[0].text.trim().length > 0, `${file} has content`);
    const ruleId = RULE_FOR_FILE[file];
    if (!ruleId) {
      continue;
    }
    const rule = SCAFFOLD_GUARDRAILS.find((entry) => entry.id === ruleId);
    assert.ok(rule, `rule missing: ${ruleId}`);
    assert.equal(rule.check(result.content[0].text, { mode: "scaffold", fileName: file }).pass, true, `${file} passes ${ruleId}`);
  }
  const editorconfig = extractSingleScaffoldFile(SECTION, ".editorconfig").content[0].text;
  const markdownRule = SCAFFOLD_GUARDRAILS.find((entry) => entry.id === "scaffold-editorconfig-md");
  assert.equal(markdownRule.check(editorconfig, { mode: "scaffold", fileName: ".editorconfig" }).pass, true);
  assert.equal(
    FILES.some((file) => /eslintrc/iu.test(file)),
    false,
    "no legacy eslintrc template",
  );
});

test("the configuration skill has no tsconfig, eslintrc or corepack documentation section", () => {
  const prose = SKILL.split("## Project Scaffolding", 1)[0];

  assert.doesNotMatch(prose, /^#{2,3}\s+.*(?:tsconfig|eslintrc|corepack)/imu);
  assert.doesNotMatch(prose, /\.eslintrc/iu, "no legacy eslintrc recommendation");
  assert.match(prose, /pkg-no-corepack/u, "corepack policy is delegated to rule-toolchain-pnpm");
});

test("repository .gitattributes exists and normalizes text files to LF", () => {
  const path = `${ROOT}.gitattributes`;
  assert.equal(existsSync(path), true);

  const body = readFileSync(path, "utf8");
  assert.match(body, /^\*\s+text=auto\s+eol=lf\s*$/mu);
  assert.match(body, /^\*\.png\s+binary\s*$/mu);
  assert.equal(body.includes("\r\n"), false);
  assert.match(execFileSync("git", ["check-attr", "eol", "--", "package.json"], { cwd: ROOT, encoding: "utf8" }), /eol:\s*lf/u);
});
