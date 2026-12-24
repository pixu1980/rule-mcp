/** Unit fixtures for turbo-dev-not-cached: a persistent task sets cache false. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { turboDevNotCached } from "../_dev-not-cached.js";

const config = { fileName: "turbo.json" };

test("turbo-dev-not-cached rejects persistent without cache false and passes the wired pair", () => {
  const bad = '{\n  "tasks": {\n    "dev": { "persistent": true }\n  }\n}\n';
  const good = '{\n  "tasks": {\n    "dev": { "cache": false, "persistent": true }\n  }\n}\n';

  assert.equal(turboDevNotCached.check(bad, config).pass, false, "a persistent task must not be cached");
  assert.match(turboDevNotCached.check(bad, config).detail.join(" "), /dev/);
  assert.equal(turboDevNotCached.check(good, config).pass, true);
});
