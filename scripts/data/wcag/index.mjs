#!/usr/bin/env node
/**
 * @module scripts/update-wcag-data
 *
 * Regenerates the vendored WCAG 2.2 criteria and the WAI-ARIA 1.2 role and
 * attribute snapshot from the W3C's published data.
 *
 * The data is vendored rather than fetched at runtime for the same reason every
 * other rule-mcp output is deterministic: a tool that reaches the network to
 * answer gives a different answer when the network is down, and cannot be
 * cached. WCAG 2.2 is a Recommendation and WAI-ARIA 1.2 is a Recommendation, so
 * a sync script run deliberately is the right cadence, not a fetch on every call.
 *
 * Network only here. The server itself never calls out.
 *
 * Usage:
 *   node scripts/data/wcag/index.mjs            # report what would change
 *   node scripts/data/wcag/index.mjs --apply    # rewrite both modules
 *
 * @see https://www.w3.org/WAI/WCAG22/wcag.json - the criteria source
 * @see https://www.w3.org/TR/wai-aria-1.2/ - the ARIA snapshot source
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { parseAria } from "./_aria.mjs";
import { flatten } from "./_flatten.mjs";
import { renderAria } from "./_render-aria.mjs";
import { render } from "./_render.mjs";

const WCAG_SOURCE = "https://www.w3.org/WAI/WCAG22/wcag.json";
const ARIA_SOURCE = "https://www.w3.org/TR/wai-aria-1.2/";
const WCAG_TARGET = fileURLToPath(new URL("../../../packages/mcp/core/wcag-data/_criteria.data.js", import.meta.url));
const ARIA_TARGET = fileURLToPath(new URL("../../../packages/mcp/core/wcag-data/_aria.data.js", import.meta.url));
const apply = process.argv.includes("--apply");

async function fetchText(url) {
  const response = await fetch(url);

  if (!response.ok) {
    console.error(`Could not fetch ${url}: HTTP ${response.status}`);
    process.exit(1);
  }

  return response.text();
}

const generatedOn = new Date().toISOString().slice(0, 10);
const criteria = flatten(JSON.parse(await fetchText(WCAG_SOURCE)));
const criteriaCount = Object.keys(criteria).length;

if (criteriaCount < 50) {
  console.error(`Only ${criteriaCount} criteria parsed - the source shape changed. Refusing to write.`);
  process.exit(1);
}

const aria = parseAria(await fetchText(ARIA_SOURCE));
const strip = (text) => text.replaceAll(/^ \* Generated: .*$/gm, "").replaceAll(/^export const (?:WCAG|ARIA)_GENERATED = .*$/gm, "");

function sync(label, target, next) {
  const previous = existsSync(target) ? readFileSync(target, "utf8") : "";
  const changed = strip(previous) !== strip(next);

  if (!changed) {
    console.log(`${label}: no change.`);
    return;
  }

  if (apply) {
    writeFileSync(target, next);
    console.log(`${label}: wrote ${target}`);
  } else {
    console.log(`${label}: content differs; re-run with --apply.`);
  }
}

const byLevel = Object.values(criteria).reduce((accumulator, criterion) => ({ ...accumulator, [criterion.level]: (accumulator[criterion.level] ?? 0) + 1 }), {});
console.log(`${criteriaCount} criteria from ${WCAG_SOURCE} (A: ${byLevel.A ?? 0}, AA: ${byLevel.AA ?? 0}, AAA: ${byLevel.AAA ?? 0})`);
sync("wcag", WCAG_TARGET, render(criteria, generatedOn));
console.log(`${aria.roles.length} concrete roles, ${aria.abstractRoles.length} abstract roles, ${aria.attributes.length} attributes from ${ARIA_SOURCE}`);
sync("aria", ARIA_TARGET, renderAria(aria, generatedOn));
