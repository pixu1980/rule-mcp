/** Unit fixtures for ui-token-two-level: component tokens reference semantic roles, not primitives. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { uiTokenTwoLevel } from "../_token-two-level.js";

const badCss = ":root {\n  --button-bg: var(--foundation-color-accent-500);\n}\n";
const goodCss = ":root {\n  --button-bg: var(--color-primary);\n}\n";
const semanticCss = ":root {\n  --color-surface: var(--foundation-color-paper-50);\n}\n";
const badJson = JSON.stringify({ component: { button: { bg: { $type: "color", $value: "{foundation.color.primitive.accent-500}" } } } });
const goodJson = JSON.stringify({ component: { button: { bg: { $type: "color", $value: "{foundation.color.semantic.primary}" } } } });
const allowed = `/* rule-mcp-allow: ui-token-two-level -- legacy migration */\n${badCss}`;

test("ui-token-two-level rejects component tokens that skip semantics in CSS and tokens.json", () => {
  const bad = uiTokenTwoLevel.check(badCss, { fileName: "src/tokens.components.css" });

  assert.equal(bad.pass, false);
  assert.equal(uiTokenTwoLevel.check(goodCss, { fileName: "src/tokens.components.css" }).pass, true);
  assert.equal(uiTokenTwoLevel.check(semanticCss, { fileName: "src/tokens.components.css" }).pass, true);
  assert.equal(uiTokenTwoLevel.check(badJson, { fileName: "tokens.json" }).pass, false);
  assert.equal(uiTokenTwoLevel.check(goodJson, { fileName: "tokens.json" }).pass, true);
  assert.equal(uiTokenTwoLevel.check(allowed, { fileName: "src/tokens.components.css" }).pass, true);
  assert.match(uiTokenTwoLevel.check(badCss, { fileName: "docs/tokens.css" }).note, /skip/i);
});
