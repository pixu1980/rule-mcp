/** Unit fixtures for the four Biome guardrails: each rejects its old key and passes the 2.x shape. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { biomeFilesIncludes } from "../_files-includes.js";
import { biomeNoLinterAll } from "../_no-linter-all.js";
import { biomeNoOrganizeImports } from "../_no-organize-imports.js";
import { biomeSchemaVersion } from "../_schema-version.js";

const config = (body) => JSON.stringify(body);
const skipText = "export const hello = 1;\n";

test("biome-no-organize-imports rejects the top-level key and passes the assist form", () => {
  const bad = config({ organizeImports: { enabled: true } });
  const good = config({ assist: { enabled: true, actions: { source: { organizeImports: "on" } } } });

  assert.equal(biomeNoOrganizeImports.check(bad).pass, false, "a top-level organizeImports is old configuration");
  assert.equal(biomeNoOrganizeImports.check(good).pass, true, "assist.actions.source.organizeImports is the 2.x form");
  assert.equal(biomeNoOrganizeImports.check(skipText).pass, true, "non-JSON is not a config");
  assert.match(biomeNoOrganizeImports.check(skipText).note, /skip/i);
});

test("biome-files-includes rejects files.include and files.ignore and passes files.includes", () => {
  const include = config({ files: { include: ["src/**"] } });
  const ignore = config({ files: { ignore: ["dist/**"] } });
  const good = config({ files: { includes: ["**", "!**/dist"] } });

  assert.equal(biomeFilesIncludes.check(include).pass, false, "files.include is removed in 2.x");
  assert.equal(biomeFilesIncludes.check(ignore).pass, false, "files.ignore is removed in 2.x");
  assert.equal(biomeFilesIncludes.check(include).failCount, 1);
  assert.equal(biomeFilesIncludes.check(good).pass, true, "files.includes carries both sides");
});

test("biome-no-linter-all rejects linter.rules.all and passes preset with group overrides", () => {
  const bad = config({ linter: { rules: { all: true } } });
  const good = config({ linter: { rules: { preset: "recommended", complexity: { noUselessConstructor: "error" } } } });

  assert.equal(biomeNoLinterAll.check(bad).pass, false, "linter.rules.all is gone in 2.x");
  assert.equal(biomeNoLinterAll.check(good).pass, true);
  assert.equal(biomeNoLinterAll.check(config({ linter: { enabled: true } })).pass, true, "no rules key is not all");
});

test("biome-schema-version rejects a 1.x or 2.5 schema and passes the 2.6.11 pin", () => {
  const old = config({ $schema: "https://biomejs.dev/schemas/1.9.4/schema.json" });
  const older = config({ $schema: "https://biomejs.dev/schemas/2.5.15/schema.json" });
  const good = config({ $schema: "https://biomejs.dev/schemas/2.6.11/schema.json" });
  const none = config({ linter: { enabled: true } });

  assert.equal(biomeSchemaVersion.check(old).pass, false, "the 1.x schema line does not match the 2.6.11 install");
  assert.equal(biomeSchemaVersion.check(older).pass, false, "a 2.5 schema does not match the 2.6.11 pin");
  assert.equal(biomeSchemaVersion.check(good).pass, true, "the pinned 2.6.11 schema passes");
  assert.match(biomeSchemaVersion.check(none).note, /skip/i, "no $schema is not a version mismatch");
  assert.equal(biomeSchemaVersion.check(none).pass, true);
});
