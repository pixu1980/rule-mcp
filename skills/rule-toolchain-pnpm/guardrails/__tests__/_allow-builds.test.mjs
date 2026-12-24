/** Unit fixtures for pkg-allow-builds: approvals, strictDepBuilds and the banned global switch. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { pkgAllowBuilds } from "../_allow-builds.js";

const check = (code) => pkgAllowBuilds.check(code, { fileName: "pnpm-workspace.yaml" });

test("pkg-allow-builds rejects a disabled strictDepBuilds, a missing allowBuilds map and dangerouslyAllowAllBuilds", () => {
  const good = "strictDepBuilds: true\nallowBuilds:\n  electron: true\n  core-js: false\n";
  const loose = "strictDepBuilds: false\nallowBuilds:\n  electron: true\n";
  const none = "packages:\n  - packages/*\n";
  const all = "strictDepBuilds: true\ndangerouslyAllowAllBuilds: true\nallowBuilds:\n  electron: true\n";
  const skip = pkgAllowBuilds.check(good, { fileName: "package.json" });

  assert.equal(check(good).pass, true, "an approval map with strict builds passes");
  assert.equal(check(loose).pass, false, "strictDepBuilds false leaves builds unguarded");
  assert.equal(check(loose).failCount >= 1, true);
  assert.equal(check(none).pass, false, "a workspace with no allowBuilds map names no approved package");
  assert.equal(check(all).pass, false, "dangerouslyAllowAllBuilds is never allowed");
  assert.match(check(all).detail.join(" "), /dangerouslyAllowAllBuilds/);
  assert.match(skip.note, /skip/i);
});
