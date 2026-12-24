/** Red suite for a11y-aria-valid: only defined aria-* attributes and concrete role values. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide-a11y")?.guardrails ?? []).find((entry) => entry.id === "a11y-aria-valid");
assert.ok(rule, "rule not found: a11y-aria-valid");

const html = (code, fileName = "page.html") => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });

test("a11y-aria-valid passes known attributes, concrete roles and dynamic values", () => {
  for (const code of [
    '<div role="button" aria-label="Save" aria-expanded="false">Save</div>',
    '<div role="switch checkbox" aria-checked="true"></div>',
    "<button>Save</button>",
    "<div role={role} aria-label={label}></div>",
    '<div data-config=\'<span role="bogus" aria-nope="1">\'></div>',
  ]) {
    assert.equal(html(code).pass, true, code);
  }
});

test("a11y-aria-valid rejects an unknown aria attribute, role value and abstract role", () => {
  for (const [code, expected] of [
    ['<div aria-labl="Save"></div>', /aria-labl/u],
    ['<div role="sliderr"></div>', /sliderr/u],
    ['<div role="command"></div>', /command|abstract/u],
    ['<div role="button bogus"></div>', /bogus/u],
  ]) {
    const report = html(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), expected);
  }
});

test("a11y-aria-valid ignores ARIA in strings, template literals and framework props", () => {
  const code = [
    'const sample = \'<div aria-nope="1" role="bogus">\';',
    'const template = `<span role="sliderr" aria-wrong="x">`;',
    '<Widget aria-nope="1" role="bogus" />',
    '<div config={{ role: "bogus", "aria-nope": 1 }}></div>',
  ].join("\n");
  assert.equal(html(code, "View.tsx").pass, true);
});
