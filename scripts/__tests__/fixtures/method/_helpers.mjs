/** Shared test helpers for the method leaf suites: layer lookup and fixture trees. */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

/** Load the layered guardrails once and return the rule lookup by skill and id. */
export async function methodRule(skill, id) {
  const layered = await loadLayerGuardrails();
  const rule = (layered.get(skill)?.guardrails ?? []).find((entry) => entry.id === id);

  if (!rule) {
    throw new Error(`rule not found: ${id}`);
  }

  return rule;
}

const fixtures = fileURLToPath(new URL("./", import.meta.url));

/** Repo-relative files of one versioned method fixture tree, without README.md. */
export function methodTreeFiles(dir) {
  return readdirSync(join(fixtures, dir), { recursive: true })
    .map((name) => String(name).replaceAll("\\", "/"))
    .filter((name) => !name.endsWith("README.md"))
    .filter((name) => /\.\w+$/u.test(name))
    .sort();
}
