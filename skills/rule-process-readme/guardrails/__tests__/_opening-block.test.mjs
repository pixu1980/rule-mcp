/** Red suite for readme-opening-block: the opening paragraph states what, benefit and difference. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-readme")?.guardrails ?? []).find((entry) => entry.id === "readme-opening-block");
assert.ok(rule, "rule not found: readme-opening-block");

const readme = (body) => `# Widget\n\n${body}\n`;

test("readme-opening-block passes an opening with what, benefit and difference", () => {
  const good = readme("Widget is a CLI that parses server logs. It saves an hour a day, unlike grep.");
  assert.equal(rule.check(good, { fileName: "README.md" }).pass, true);
  assert.match(rule.check(good, { fileName: "docs/guide.md" }).note, /skip/i);
});

test("readme-opening-block rejects each missing part", () => {
  const missing = {
    what: "Faster than grep, without config, so it saves hours.",
    benefit: "Widget is a CLI that parses logs, unlike grep.",
    difference: "Widget is a CLI that parses logs so you can sleep.",
    paragraph: "",
  };

  for (const [part, body] of Object.entries(missing)) {
    const report = rule.check(readme(body), { fileName: "README.md" });
    assert.equal(report.pass, false, `missing ${part} must fail`);
    if (part !== "paragraph") {
      assert.match(report.detail.join(" "), new RegExp(part, "iu"));
    }
  }
});
