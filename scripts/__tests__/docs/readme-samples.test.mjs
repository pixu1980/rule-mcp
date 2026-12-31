/**
 * README fixtures: the open source and internal samples pass the checklist,
 * every relative link and command resolves inside the fixture, and every
 * number states a source.
 */
import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { setSkillGuardrails } from "@mcp/core/guardrails/index.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

import { allReadmeRulesPass, commandsIn, hasStatedSource, INTERNAL, OSS, readme, relativeLinks, TEMPLATES } from "../fixtures/readme/_checks.mjs";

setSkillGuardrails(await loadLayerGuardrails());

const OSS_HEADINGS = ["License and copyright", "Contributing and Code of Conduct", "Security policy", "Support and funding", "Changelog"];
const INTERNAL_HEADINGS = [
  "Architecture overview",
  "Prerequisites",
  "Quick start",
  "Development workflow",
  "Seed policy",
  "Docker usage",
  "Documentation",
  "License",
  "Agent extras",
];

test("open source and internal fixtures pass the README checklist and required sections", () => {
  const oss = readme(OSS);
  const internal = readme(INTERNAL);
  const ossTemplate = readFileSync(join(TEMPLATES, "readme-oss.md"), "utf8");
  const internalTemplate = readFileSync(join(TEMPLATES, "readme-internal.md"), "utf8");

  allReadmeRulesPass(oss);
  allReadmeRulesPass(internal);

  for (const heading of OSS_HEADINGS) {
    assert.match(oss, new RegExp(`^## ${heading}$`, "m"), `oss fixture must carry ${heading}`);
    assert.match(ossTemplate, new RegExp(`^## ${heading}$`, "m"), `readme-oss.md must carry ${heading}`);
  }

  for (const heading of INTERNAL_HEADINGS) {
    assert.match(internal, new RegExp(`^## ${heading}$`, "m"), `internal fixture must carry ${heading}`);
    assert.match(internalTemplate, new RegExp(`^## ${heading}$`, "m"), `readme-internal.md must carry ${heading}`);
  }
});

test("every relative link in the fixtures and README template resolves", () => {
  for (const dir of [OSS, INTERNAL]) {
    const links = relativeLinks(readme(dir));

    assert.ok(links.length > 0, `${dir} has a relative link to resolve`);

    for (const link of links) {
      assert.ok(existsSync(join(dir, link)), `${dir}/README.md: missing ${link}`);
    }
  }

  for (const link of relativeLinks(readFileSync(join(TEMPLATES, "readme-oss.md"), "utf8"))) {
    assert.ok(existsSync(join(OSS, link)), `readme-oss.md links ${link} and the oss fixture must ship it`);
  }
});

test("every command in the README fixtures is backed by a script or compose file", () => {
  for (const dir of [OSS, INTERNAL]) {
    const commands = commandsIn(readme(dir));
    const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));

    assert.ok(commands.length > 0, `${dir} has sample commands`);

    for (const command of commands) {
      const pnpm = /^pnpm\s+([a-z-]+)$/u.exec(command);

      if (pnpm) {
        assert.ok(pnpm[1] === "install" || pnpm[1] in manifest.scripts, `${dir}: pnpm ${pnpm[1]} is not a package script`);
        continue;
      }

      if (command === "docker compose up") {
        assert.ok(existsSync(join(dir, "compose.yaml")), `${dir}: docker compose up needs compose.yaml`);
        continue;
      }

      assert.fail(`${dir}: unchecked command ${command}`);
    }
  }
});

test("every number in the README fixtures has a stated source", () => {
  for (const dir of [OSS, INTERNAL]) {
    let fence = false;

    for (const line of readme(dir).split("\n")) {
      if (/^(```|~~~)/u.test(line.trim())) {
        fence = !fence;
        continue;
      }

      if (fence) {
        continue;
      }

      const prose = line
        .replaceAll(/`[^`]*`/gu, "")
        .replace(/^\s*\d+\.\s+/u, "")
        .replaceAll(/\[([^\]]*)\]\([^)]*\)/gu, "$1");

      if (/\d/u.test(prose)) {
        assert.ok(hasStatedSource(prose), `${dir}: unsourced number in: ${line.trim()}`);
      }
    }
  }
});
