/** The commit-msg hook wires the six message guardrails on a temporary repository. */
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const HOOK = join(ROOT, ".githooks", "commit-msg");
const CLI = join(ROOT, "bin", "rule-mcp.js");

function makeRepo(t) {
  const dir = mkdtempSync(join(tmpdir(), "rule-commit-msg-hook-"));
  const home = mkdtempSync(join(tmpdir(), "rule-commit-msg-home-"));
  const bin = join(dir, ".test-bin");
  const message = join(dir, "message.txt");

  t.after(() => {
    rmSync(dir, { recursive: true, force: true });
    rmSync(home, { recursive: true, force: true });
  });

  mkdirSync(join(dir, ".githooks"), { recursive: true });
  mkdirSync(bin, { recursive: true });
  copyFileSync(HOOK, join(dir, ".githooks", "commit-msg"));
  chmodSync(join(dir, ".githooks", "commit-msg"), 0o755);

  const init = spawnSync("git", ["init", "-q", "-b", "main"], { cwd: dir, encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);

  writeFileSync(join(bin, "rule-mcp"), `#!/bin/sh\nif [ "$1" = "--version" ]; then echo 0.0.0; exit 0; fi\nexec "${process.execPath}" "${CLI}" "$@"\n`);
  chmodSync(join(bin, "rule-mcp"), 0o755);

  return { dir, home, bin, message };
}

function runHook(repo, text) {
  writeFileSync(repo.message, text);

  return spawnSync("sh", [join(repo.dir, ".githooks", "commit-msg"), repo.message], {
    cwd: repo.dir,
    encoding: "utf8",
    env: { ...process.env, HOME: repo.home, PATH: `${repo.bin}:${dirname(process.execPath)}:/usr/bin:/bin` },
  });
}

test("the commit-msg hook rejects a missing DCO trailer and a WIP on main", (t) => {
  const repo = makeRepo(t);

  const noSignoff = runHook(repo, "feat(git): add message rules\n");
  assert.equal(noSignoff.status, 1, noSignoff.stdout + noSignoff.stderr);
  assert.match(noSignoff.stderr, /commit-dco-trailer|Signed-off-by/u);

  const wip = runHook(repo, "feat(git): WIP add rules\n\nSigned-off-by: Test User <test@example.org>\n");
  assert.equal(wip.status, 1, wip.stdout + wip.stderr);
  assert.match(wip.stderr, /commit-no-wip|WIP/u);
});

test("the commit-msg hook allows a signed, scoped message on main", (t) => {
  const repo = makeRepo(t);
  const result = runHook(repo, "feat(git): add message rules\n\nSigned-off-by: Test User <test@example.org>\n");

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /follows type\(scope\)/u);
});
