/** Red suite for a11y-aria-required: a role carries its required states and properties. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-a11y")?.guardrails ?? []).find((entry) => entry.id === "a11y-aria-required");
assert.ok(rule, "rule not found: a11y-aria-required");

const html = (code, fileName = "page.html") => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });

test("a11y-aria-required passes roles with their required states and conditional separators", () => {
  for (const code of [
    '<div role="checkbox" aria-checked="false"></div>',
    '<div role="combobox" aria-controls="list" aria-expanded="false"></div>',
    '<div role="slider" aria-valuenow="10"></div>',
    '<div role="heading" aria-level="2">Title</div>',
    '<div role="separator"></div>',
    '<div role="separator" tabindex="0" aria-valuenow="50"></div>',
    '<div role="checkbox" aria-checked={checked}></div>',
    '<Widget role="checkbox" />',
  ]) {
    assert.equal(html(code).pass, true, code);
  }

  for (const code of ["const sample = '<div role=\"checkbox\"></div>';", 'const template = `<div role="slider"></div>`;']) {
    assert.equal(html(code, "View.tsx").pass, true, code);
  }
});

test("a11y-aria-required rejects a role missing a required state or property", () => {
  for (const [code, expected] of [
    ['<div role="checkbox"></div>', /aria-checked/u],
    ['<div role="combobox" aria-expanded="false"></div>', /aria-controls/u],
    ['<div role="slider"></div>', /aria-valuenow/u],
    ['<div role="heading">Title</div>', /aria-level/u],
    ['<div role="separator" tabindex="0"></div>', /aria-valuenow/u],
  ]) {
    const report = html(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});
