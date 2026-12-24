/** Unit fixtures for ui-token-no-hardcoded: raw hex and spacing under src with tokens, plus escape hatch. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { uiTokenNoHardcoded } from "../_token-no-hardcoded.js";

const css = "button {\n  color: var(--color-text);\n  background: #ffffff;\n  padding: 1.2rem;\n}\n";
const good = "button {\n  color: var(--color-text);\n  padding: var(--space-md);\n}\n";
const allowed = `/* rule-mcp-allow: ui-token-no-hardcoded -- legacy vendor surface */\n${css}`;

test("ui-token-no-hardcoded rejects raw hex and spacing under src and honors scope and escape hatch", () => {
  const bad = uiTokenNoHardcoded.check(css, { fileName: "src/Button.css" });

  assert.equal(bad.pass, false);
  assert.equal(bad.failCount, 2);
  assert.match(bad.detail.join(" "), /raw hex/);
  assert.match(bad.detail.join(" "), /raw spacing/);
  assert.equal(uiTokenNoHardcoded.check(good, { fileName: "src/Button.css" }).pass, true);
  assert.equal(uiTokenNoHardcoded.check(allowed, { fileName: "src/Button.css" }).pass, true);
  assert.match(uiTokenNoHardcoded.check(css, { fileName: "docs/example.css" }).note, /skip/i);
  assert.match(uiTokenNoHardcoded.check("button { color: #fff; }\n", { fileName: "src/Fresh.css" }).note, /skip/i);
});
