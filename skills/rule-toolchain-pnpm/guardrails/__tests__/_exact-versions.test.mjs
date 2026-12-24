/** Unit fixtures for pkg-exact-versions across dependencies, overrides and catalog entries. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";

import { pkgExactVersions } from "../_exact-versions.js";

const check = (code, fileName) => pkgExactVersions.check(code, { helpers: GUARDRAIL_HELPERS, fileName });

test("pkg-exact-versions rejects ranges in dependencies, overrides and catalogs and passes exact pins", () => {
  const badDep = JSON.stringify({ dependencies: { zod: "^3.23.0" } });
  const goodDep = JSON.stringify({ dependencies: { zod: "3.23.0" } });
  const badOverride = JSON.stringify({ pnpm: { overrides: { zod: "^3.23.0" } } });
  const goodOverride = JSON.stringify({ pnpm: { overrides: { zod: "3.23.0" } } });
  const badWorkspaceOverride = "packages:\n  - packages/*\noverrides:\n  zod: ^3.23.0\n";
  const goodWorkspaceOverride = "packages:\n  - packages/*\noverrides:\n  zod: 3.23.0\n";
  const badCatalog = "packages:\n  - packages/*\ncatalog:\n  react: ^18.3.1\n";
  const goodCatalog = "packages:\n  - packages/*\ncatalog:\n  react: 18.3.1\n";
  const badNamed = "packages:\n  - packages/*\ncatalogs:\n  legacy:\n    react: ^17.0.0\n";
  const goodNamed = "packages:\n  - packages/*\ncatalogs:\n  legacy:\n    react: 17.0.0\n";

  assert.equal(check(badDep, "package.json").pass, false);
  assert.equal(check(goodDep, "package.json").pass, true);
  assert.equal(check(badOverride, "package.json").pass, false, "overrides carry exact versions too");
  assert.equal(check(badOverride, "package.json").failCount, 1);
  assert.equal(check(goodOverride, "package.json").pass, true);
  assert.equal(check(badWorkspaceOverride, "pnpm-workspace.yaml").pass, false, "workspace overrides are pinned");
  assert.equal(check(goodWorkspaceOverride, "pnpm-workspace.yaml").pass, true);
  assert.equal(check(badCatalog, "pnpm-workspace.yaml").pass, false, "catalog entries are pinned");
  assert.equal(check(badCatalog, "pnpm-workspace.yaml").failCount, 1);
  assert.equal(check(goodCatalog, "pnpm-workspace.yaml").pass, true);
  assert.equal(check(badNamed, "pnpm-workspace.yaml").pass, false, "named catalog entries are pinned");
  assert.equal(check(goodNamed, "pnpm-workspace.yaml").pass, true);
});
