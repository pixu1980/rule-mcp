/** Unit fixtures for ui-reuse-system-component: a system component is not reimplemented locally. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { uiReuseSystemComponent } from "../_reuse-system-component.js";

const fileList = ["packages/ui/src/Button/Button.jsx", "packages/ui/src/Card/Card.jsx"];
const bad = "export function Button() {\n  return <button>Save</button>;\n}\n";
const good = "export function SettingsForm() {\n  return <form></form>;\n}\n";
const allowed = `// rule-mcp-allow: ui-reuse-system-component -- temporary fork tracked in issue 12\n${bad}`;

test("ui-reuse-system-component rejects a local duplicate of a system component", () => {
  const report = uiReuseSystemComponent.check(bad, { fileName: "src/routes/SettingsButton.jsx", fileList });

  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Button/);
  assert.equal(uiReuseSystemComponent.check(good, { fileName: "src/routes/SettingsForm.jsx", fileList }).pass, true);
  assert.equal(uiReuseSystemComponent.check(allowed, { fileName: "src/routes/SettingsButton.jsx", fileList }).pass, true);
  assert.match(uiReuseSystemComponent.check(bad, { fileName: "src/routes/SettingsButton.jsx" }).note, /listing|skip/i);
  assert.match(uiReuseSystemComponent.check(bad, { fileName: "docs/Button.jsx", fileList }).note, /skip/i);
});
