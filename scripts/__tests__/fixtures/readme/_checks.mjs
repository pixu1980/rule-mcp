/** Shared helpers for the README sample verification tests. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { checkCode } from "@mcp/core/guardrails/index.js";

export const OSS = fileURLToPath(new URL("oss", import.meta.url));
export const INTERNAL = fileURLToPath(new URL("internal", import.meta.url));
export const TEMPLATES = fileURLToPath(new URL("../../../../skills/rule-process-readme/assets/templates/", import.meta.url));

const LINKS = /\[[^\]]*\]\(([^)]+)\)/gu;
const SOURCE = /\[[^\]]*\]\([^)]*\)|<https?:\/\/[^>]+>|https?:\/\/|\[\^[^\]]+\]|\b(?:source|sources|benchmark|benchmarks|measured|measurement|per|see|based\s+on)\b/iu;

export function relativeLinks(markdown) {
  return [...markdown.matchAll(LINKS)]
    .map((match) => match[1].trim().split(/\s+/u, 1)[0])
    .filter((href) => !/^[a-z][a-z0-9+.-]*:/iu.test(href) && !href.startsWith("#"))
    .map((href) => href.split("#", 1)[0]);
}

export function commandsIn(markdown) {
  const commands = [];

  for (const match of markdown.matchAll(/```(?:sh|bash)\n([\s\S]*?)```/gu)) {
    for (const line of match[1].split("\n")) {
      const trimmed = line.trim();

      if (trimmed !== "" && !trimmed.startsWith("#")) {
        commands.push(trimmed);
      }
    }
  }

  const prose = markdown.replaceAll(/```[\s\S]*?```/gu, "");

  for (const match of prose.matchAll(/`([^`]+)`/gu)) {
    if (/^(?:pnpm\s+[a-z-]+|docker compose\b)/u.test(match[1])) {
      commands.push(match[1]);
    }
  }

  return commands;
}

export function readme(dir) {
  return readFileSync(join(dir, "README.md"), "utf8");
}

export function allReadmeRulesPass(body) {
  const report = checkCode("rule-process-readme", body, { fileName: "README.md" });
  const failures = report.failed.filter((failure) => failure.id.startsWith("readme-"));

  assert.deepEqual(
    failures.map((failure) => failure.id),
    [],
    `README failures: ${JSON.stringify(failures)}`,
  );
}

export function hasStatedSource(line) {
  return SOURCE.test(line);
}
