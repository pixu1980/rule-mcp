#!/usr/bin/env node
/** Check every non-test example under the skills examples trees against the catalog JavaScript guardrails. */
import { globSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

import { checkCode, setSkillGuardrails } from "@mcp/core/guardrails/index.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

export const EXAMPLE_GLOB = "skills/**/examples/**/*.js";

/** Vitest and Playwright examples run in the user's project, not this runner. */
export function isExampleTest(file) {
  return /\.test\.[cm]?js$/u.test(file);
}

/** Run the JavaScript guardrails over every shipped example file. */
export async function checkExamples() {
  const layered = await loadLayerGuardrails();
  setSkillGuardrails(layered);
  const files = globSync(EXAMPLE_GLOB)
    .filter((file) => !isExampleTest(file))
    .sort();
  const failures = [];

  for (const file of files) {
    const report = checkCode("rule-styleguide-javascript", readFileSync(file, "utf8"), { fileName: file });
    if (!report.allPass) {
      failures.push({ file, rules: report.failed.map((rule) => rule.id) });
    }
  }

  return { files, failures };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { files, failures } = await checkExamples();
  if (failures.length > 0) {
    console.error(`example-lint: ${failures.length} of ${files.length} example files fail:`);
    for (const failure of failures) {
      console.error(`  ${failure.file}: ${failure.rules.join(", ")}`);
    }
    process.exitCode = 1;
  } else {
    console.log(`example-lint: ${files.length} example files pass`);
  }
}
