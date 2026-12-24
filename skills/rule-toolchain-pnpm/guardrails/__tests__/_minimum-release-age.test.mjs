/** Unit fixtures for pkg-minimum-release-age: explicit cooldown at or above the 1440 minute floor. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { pkgMinimumReleaseAge } from "../_minimum-release-age.js";

const check = (code) => pkgMinimumReleaseAge.check(code, { fileName: "pnpm-workspace.yaml" });

test("pkg-minimum-release-age rejects a missing or low cooldown and passes the floor", () => {
  const missing = "packages:\n  - packages/*\npackages:\n  - apps/*\n";
  const zero = "minimumReleaseAge: 0\n";
  const low = "minimumReleaseAge: 60\n";
  const floor = "minimumReleaseAge: 1440\n";
  const higher = "minimumReleaseAge: 4320\n";
  const skip = pkgMinimumReleaseAge.check("{}", { fileName: "package.json" });

  assert.equal(check(missing).pass, false, "a new workspace states its cooldown");
  assert.equal(check(zero).pass, false, "zero disables the cooldown");
  assert.equal(check(low).pass, false, "60 minutes is below the one day floor");
  assert.equal(check(floor).pass, true, "1440 minutes is the documented floor");
  assert.equal(check(higher).pass, true, "a longer cooldown is allowed");
  assert.match(check(low).detail.join(" "), /1440/);
  assert.match(skip.note, /skip/i);
});
