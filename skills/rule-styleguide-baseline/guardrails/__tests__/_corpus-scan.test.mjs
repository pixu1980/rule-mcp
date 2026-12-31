/** Corpus scan: every curated feature recommendation across skills names its Baseline state. */
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { checkCode, setSkillGuardrails } from "@mcp/core/guardrails/index.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

import { BASELINE_FEATURES } from "../_baseline-data.js";
import { markdownSentences } from "../_markdown.js";

setSkillGuardrails(await loadLayerGuardrails());

const SKILLS = fileURLToPath(new URL("../../../", import.meta.url));
const failures = [];
const mentions = [];

for (const entry of readdirSync(SKILLS, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === "rule-styleguide-baseline") {
    continue;
  }

  const file = `skills/${entry.name}/SKILL.md`;
  let body;

  try {
    body = readFileSync(join(SKILLS, entry.name, "SKILL.md"), "utf8");
  } catch {
    continue;
  }

  for (const sentence of markdownSentences(body)) {
    for (const feature of BASELINE_FEATURES) {
      if (feature.pattern.test(sentence)) {
        mentions.push({ skill: entry.name, feature: feature.name });
      }
    }
  }

  const report = checkCode("rule-styleguide-baseline", body, { fileName: file });

  for (const failure of report.failed.filter((item) => item.id === "baseline-state-annotation")) {
    failures.push({ file, detail: failure.detail });
  }
}

test("the curated feature list is live in the skill corpus", () => {
  assert.ok(mentions.length > 0, "curated features must appear in at least one skill");
  assert.ok(
    mentions.some((mention) => mention.feature === "OffscreenCanvas"),
    "OffscreenCanvas is a curated corpus feature",
  );
});

test("every curated feature recommendation names its Baseline state", () => {
  assert.deepEqual(failures, [], `unannotated feature recommendations:\n${JSON.stringify(failures, null, 2)}`);
});
