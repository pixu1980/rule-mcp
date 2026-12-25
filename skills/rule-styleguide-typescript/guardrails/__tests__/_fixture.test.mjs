/** The TypeScript sample passes the skill guardrails, Prettier and tsc --noEmit. */
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { GUARDRAILS } from "../index.js";

const DIR = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/typescript/", import.meta.url));
const SAMPLE = join(DIR, "example.ts");
const TYPESCRIPT = "7.0.2";

test("every TypeScript sample passes the TypeScript guardrails", () => {
  const code = readFileSync(SAMPLE, "utf8");

  for (const rule of GUARDRAILS) {
    const result = rule.check(code, { fileName: "example.ts", helpers: GUARDRAIL_HELPERS });

    assert.equal(result.pass, true, `${rule.id} must pass: ${JSON.stringify(result.detail ?? [])}`);
  }
});

test("the TypeScript sample compiles with tsc --noEmit", () => {
  const result = spawnSync("pnpm", ["dlx", `--package=typescript@${TYPESCRIPT}`, "tsc", "--noEmit", "-p", join(DIR, "tsconfig.json")], {
    cwd: DIR,
    encoding: "utf8",
    timeout: 120_000,
  });

  assert.equal(result.status, 0, `${result.stdout ?? ""}${result.stderr ?? ""}`);
});

test("the TypeScript sample passes prettier --check", () => {
  const result = spawnSync("pnpm", ["exec", "prettier", "--check", SAMPLE, join(DIR, "tsconfig.json")], {
    cwd: fileURLToPath(new URL("../../../../", import.meta.url)),
    encoding: "utf8",
    timeout: 60_000,
  });

  assert.equal(result.status, 0, `${result.stdout ?? ""}${result.stderr ?? ""}`);
});
