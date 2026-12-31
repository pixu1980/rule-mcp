/** Unit fixtures for ui-states-required: interactive controls cover disabled, loading and error. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { uiStatesRequired } from "../_states-required.js";

const bad = 'export function Save() {\n  return <button type="button">Save</button>;\n}\n';
const good = 'export function Save() {\n  return <button type="button" disabled aria-busy="true" aria-invalid="false">Save</button>;\n}\n';
const allowed = `// rule-mcp-allow: ui-states-required -- static marketing button\n${bad}`;

test("ui-states-required rejects a bare interactive control and passes state attributes and escape hatch", () => {
  const report = uiStatesRequired.check(bad, { fileName: "src/Save.jsx" });

  assert.equal(report.pass, false);
  assert.equal(report.failCount, 3);
  assert.match(report.detail.join(" "), /disabled/);
  assert.match(report.detail.join(" "), /loading/);
  assert.match(report.detail.join(" "), /error/);
  assert.equal(uiStatesRequired.check(good, { fileName: "src/Save.jsx" }).pass, true);
  assert.equal(uiStatesRequired.check(allowed, { fileName: "src/Save.jsx" }).pass, true);
  assert.match(uiStatesRequired.check(bad, { fileName: "docs/example.jsx" }).note, /skip/i);
  assert.match(uiStatesRequired.check("export const x = 1;\n", { fileName: "src/util.js" }).note, /skip/i);
});
