/** Unit fixtures for ui-reduced-motion: animation and transition need a reduced-motion path. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { uiReducedMotion } from "../_reduced-motion.js";

const bad = "button {\n  transition: transform 180ms ease;\n}\n";
const good = `${bad}@media (prefers-reduced-motion: reduce) {\n  button {\n    transition: none;\n  }\n}\n`;
const allowed = `/* rule-mcp-allow: ui-reduced-motion -- canvas demo with explicit user control */\n${bad}`;

test("ui-reduced-motion rejects motion without the media query and passes the reduced-motion rule", () => {
  assert.equal(uiReducedMotion.check(bad, { fileName: "src/Button.css" }).pass, false);
  assert.equal(uiReducedMotion.check(good, { fileName: "src/Button.css" }).pass, true);
  assert.equal(uiReducedMotion.check(allowed, { fileName: "src/Button.css" }).pass, true);
  assert.match(uiReducedMotion.check("button { color: red; }\n", { fileName: "src/Button.css" }).note, /skip/i);
  assert.match(uiReducedMotion.check(bad, { fileName: "docs/Button.css" }).note, /skip/i);
});
