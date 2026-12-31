/** The JSON samples parse, validate against their schema and pass Prettier. */
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { parseJson } from "../_json.js";
import { GUARDRAILS } from "../index.js";

const DIR = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/json/", import.meta.url));
const PAGE = ["order.json", "order.schema.json", "settings.jsonc"];

test("every JSON sample parses in its dialect and passes the JSON guardrails", () => {
  const order = JSON.parse(readFileSync(join(DIR, "order.json"), "utf8"));
  const schema = JSON.parse(readFileSync(join(DIR, "order.schema.json"), "utf8"));
  const settings = parseJson(readFileSync(join(DIR, "settings.jsonc"), "utf8"), "settings.jsonc");

  assert.equal(order.id, "ord_123");
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(settings.strict, true);
  assert.deepEqual(settings.paths, { "@/*": ["./src/*"] });

  for (const file of PAGE) {
    const code = readFileSync(join(DIR, file), "utf8");

    for (const rule of GUARDRAILS) {
      const result = rule.check(code, { fileName: file });

      assert.equal(result.pass, true, `${rule.id} must pass for ${file}: ${JSON.stringify(result.detail ?? [])}`);
    }
  }
});

test("the contract sample validates against its JSON Schema", () => {
  const result = spawnSync("pnpm", ["dlx", "ajv-cli@5.0.0", "validate", "--spec=draft2020", "-s", join(DIR, "order.schema.json"), "-d", join(DIR, "order.json"), "--all-errors"], {
    cwd: DIR,
    encoding: "utf8",
    timeout: 120_000,
  });

  assert.equal(result.status, 0, `${result.stdout ?? ""}${result.stderr ?? ""}`);
});

test("the samples pass prettier --check", () => {
  const result = spawnSync("pnpm", ["exec", "prettier", "--check", ...PAGE.map((file) => join(DIR, file))], {
    cwd: fileURLToPath(new URL("../../../../", import.meta.url)),
    encoding: "utf8",
    timeout: 60_000,
  });

  assert.equal(result.status, 0, `${result.stdout ?? ""}${result.stderr ?? ""}`);
});
