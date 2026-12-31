/** Unit fixtures for turbo-outputs-declared: a cacheable task declares its outputs. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { turboOutputsDeclared } from "../_outputs-declared.js";

const config = { fileName: "turbo.json" };

test("turbo-outputs-declared rejects a cacheable task with no outputs and passes outputs or cache false", () => {
  const bad = '{\n  "tasks": {\n    "build": { "dependsOn": ["^build"] }\n  }\n}\n';
  const empty = '{\n  "tasks": {\n    "typecheck": { "outputs": [] }\n  }\n}\n';
  const good = '{\n  "tasks": {\n    "build": { "outputs": ["dist/**"] },\n    "dev": { "cache": false, "persistent": true }\n  }\n}\n';

  assert.equal(turboOutputsDeclared.check(bad, config).pass, false, "a cacheable task with no outputs restores nothing");
  assert.match(turboOutputsDeclared.check(bad, config).detail.join(" "), /build/);
  assert.equal(turboOutputsDeclared.check(empty, config).pass, true, "explicit empty outputs documents log-only caching");
  assert.equal(turboOutputsDeclared.check(good, config).pass, true);
});
