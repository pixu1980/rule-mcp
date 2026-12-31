/** Unit fixtures for pkg-catalog-range: catalog entries carry exact versions, never ranges. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { pkgCatalogRange } from "../_catalog-range.js";

const check = (code) => pkgCatalogRange.check(code, { fileName: "pnpm-workspace.yaml" });

test("pkg-catalog-range rejects a range in catalog and named catalogs entries and passes exact pins", () => {
  const bad = "packages:\n  - packages/*\ncatalog:\n  react: ^18.3.1\n";
  const badNamed = "packages:\n  - packages/*\ncatalogs:\n  legacy:\n    react: ~17.0.0\n";
  const good = "packages:\n  - packages/*\ncatalog:\n  react: 18.3.1\ncatalogs:\n  legacy:\n    react: 17.0.2\n";
  const skip = pkgCatalogRange.check(good, { fileName: "package.json" });

  assert.equal(check(bad).pass, false, "a catalog range spreads to every package referencing it");
  assert.equal(check(bad).failCount, 1);
  assert.equal(check(badNamed).pass, false, "named catalogs are checked too");
  assert.equal(check(good).pass, true, "exact catalog entries pass");
  assert.match(skip.note, /skip/i);
});
