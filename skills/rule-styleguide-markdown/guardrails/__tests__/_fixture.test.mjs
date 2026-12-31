/** The Markdown samples pass the six rules and Prettier. */
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { GUARDRAILS } from "../index.js";

const DIR = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/markdown/", import.meta.url));
const FILES = ["good.md", "sibling.md"];

test("the Markdown samples pass the six Markdown guardrails", () => {
  const files = readdirSync(DIR)
    .filter((name) => name.endsWith(".md"))
    .sort();

  assert.deepEqual(files, FILES, "every sample file is listed");

  for (const file of FILES) {
    const code = readFileSync(join(DIR, file), "utf8");

    for (const rule of GUARDRAILS) {
      const result = rule.check(code, { fileName: file });

      assert.equal(result.pass, true, `${rule.id} must pass for ${file}: ${JSON.stringify(result.detail ?? [])}`);
    }
  }
});

test("the Markdown samples pass prettier --check", () => {
  const result = spawnSync("pnpm", ["exec", "prettier", "--check", ...FILES.map((file) => join(DIR, file))], {
    cwd: fileURLToPath(new URL("../../../../", import.meta.url)),
    encoding: "utf8",
    timeout: 60_000,
  });

  assert.equal(result.status, 0, `${result.stdout ?? ""}${result.stderr ?? ""}`);
});
