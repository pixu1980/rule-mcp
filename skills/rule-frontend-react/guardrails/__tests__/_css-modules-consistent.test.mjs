/** Red suite for react-css-modules-consistent: the body accepts CSS Modules like the Guardrails section. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-react")?.guardrails ?? []).find((entry) => entry.id === "react-css-modules-consistent");
assert.ok(rule, "rule not found: react-css-modules-consistent");

const check = (code, fileName = "skills/rule-frontend-react/SKILL.md") => rule.check(code, { fileName });

test("react-css-modules-consistent rejects a body forbidding CSS Modules", () => {
  const report = check("6. **No CSS-in-JS, no CSS Modules, no Tailwind**.\n\n**external-css** (CSS Modules)\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /CSS Modules/i);
});

test("react-css-modules-consistent accepts allowed CSS Modules and skips non-docs", () => {
  assert.equal(check("6. **No CSS-in-JS, no Tailwind** - external `.css` files or CSS Modules only.\n").pass, true);
  assert.match(check("No CSS Modules.\n", "src/app.jsx").note, /skip/i);
});
