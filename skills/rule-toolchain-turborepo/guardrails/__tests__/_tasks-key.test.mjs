/** Unit fixtures for turbo-tasks-key: turbo.json uses tasks, not pipeline. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { turboTasksKey } from "../_tasks-key.js";

const config = { fileName: "turbo.json" };

test("turbo-tasks-key rejects pipeline and passes tasks", () => {
  const bad = '{\n  "pipeline": {\n    "build": { "outputs": ["dist/**"] }\n  }\n}\n';
  const good = '{\n  "tasks": {\n    "build": { "outputs": ["dist/**"] }\n  }\n}\n';
  const skip = turboTasksKey.check(bad, { fileName: "package.json" });

  assert.equal(turboTasksKey.check(bad, config).pass, false, "pipeline is not read in 2.x");
  assert.match(turboTasksKey.check(bad, config).detail.join(" "), /pipeline/);
  assert.equal(turboTasksKey.check(good, config).pass, true, "tasks is the 2.x key");
  assert.match(skip.note, /skip/i);
});
