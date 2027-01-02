/**
 * @module test/tokensave/bin
 *
 * PATH lookup for the TokenSave executables, and the command the legacy CLI
 * fallback runs (a Windows `.cmd` shim needs a shell).
 */
import { strict as assert } from "node:assert";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { findExecutable, findTokensaveBinary, tokensaveCommand } from "../_bin.js";

test("findExecutable resolves a POSIX binary and skips a missing directory", (t) => {
  const root = mkdtempSync(join(tmpdir(), "rule-mcp-bin-"));
  const binary = join(root, "tokensave");
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(binary, "");
  chmodSync(binary, 0o755);
  assert.equal(findTokensaveBinary({ platform: "linux", path: root }), binary);
  assert.equal(findTokensaveBinary({ platform: "linux", path: join(root, "missing") }), undefined);
  assert.equal(findExecutable("tokensave", { platform: "linux", path: "" }), undefined);
});

test("tokensaveCommand resolves a Windows .cmd shim through a shell", (t) => {
  const root = mkdtempSync(join(tmpdir(), "rule-mcp-bin-win-"));
  const shim = join(root, "tokensave.CMD");
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(shim, "@echo off");
  assert.equal(findTokensaveBinary({ platform: "win32", path: root, pathExt: ".CMD;.EXE" }), shim);
  const command = tokensaveCommand(["tool", "status"], { platform: "win32", env: { PATH: root, PATHEXT: ".CMD" } });
  assert.equal(command.file, shim);
  assert.equal(command.shell, true);
  assert.equal(tokensaveCommand(["sync"], { platform: "linux", env: { PATH: "" } }).file, "tokensave");
});
