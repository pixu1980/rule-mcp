/**
 * @module test/tokensave/binary
 *
 * Cross-platform discovery for `tokensave-mcp` and the `tokensave` CLI fallback.
 */
import { strict as assert } from "node:assert";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { findExecutable, resolveMcpServer, TOKENSAVE_CLI_BINARY, TOKENSAVE_MCP_BINARY } from "../_binary.js";

function withScratch(fn) {
  const dir = mkdtempSync(join(tmpdir(), "rule-mcp-ts-bin-"));

  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("findExecutable resolves an executable file on POSIX PATH and skips directories", () =>
  withScratch((dir) => {
    const first = join(dir, "first");
    const second = join(dir, "second");

    mkdirSync(join(first, TOKENSAVE_MCP_BINARY), { recursive: true });
    mkdirSync(second, { recursive: true });
    const bin = join(second, TOKENSAVE_MCP_BINARY);
    writeFileSync(bin, "#!/bin/sh\n");
    chmodSync(bin, 0o755);

    const found = findExecutable(TOKENSAVE_MCP_BINARY, {
      platform: "linux",
      env: { PATH: `:${first}:${second}` },
    });

    assert.equal(found, bin);
    assert.equal(findExecutable(TOKENSAVE_MCP_BINARY, { platform: "linux", env: {} }), null);
  }));

test("findExecutable resolves Windows PATHEXT shims and explicit extensions", () =>
  withScratch((dir) => {
    const cmd = join(dir, `${TOKENSAVE_MCP_BINARY}.CMD`);
    writeFileSync(cmd, "@echo off\r\n");

    const env = { Path: dir, PATHEXT: ".EXE;.CMD" };

    assert.equal(findExecutable(TOKENSAVE_MCP_BINARY, { platform: "win32", env }), cmd);
    assert.equal(findExecutable(`${TOKENSAVE_MCP_BINARY}.CMD`, { platform: "win32", env }), cmd);
    assert.equal(findExecutable("missing", { platform: "win32", env: { Path: dir } }), null);
  }));

test("resolveMcpServer prefers tokensave-mcp over tokensave and falls back cleanly", () =>
  withScratch((dir) => {
    const onlyCli = join(dir, "cli");
    const both = join(dir, "both");
    mkdirSync(onlyCli, { recursive: true });
    mkdirSync(both, { recursive: true });

    for (const target of [join(onlyCli, TOKENSAVE_CLI_BINARY), join(both, TOKENSAVE_CLI_BINARY), join(both, TOKENSAVE_MCP_BINARY)]) {
      writeFileSync(target, "#!/bin/sh\n");
      chmodSync(target, 0o755);
    }

    const preferred = resolveMcpServer({ platform: "linux", env: { PATH: both } });
    assert.equal(preferred?.kind, TOKENSAVE_MCP_BINARY);
    assert.deepEqual(preferred?.args, ["serve"]);
    assert.equal(preferred?.command, join(both, TOKENSAVE_MCP_BINARY));

    const fallback = resolveMcpServer({ platform: "linux", env: { PATH: onlyCli } });
    assert.equal(fallback?.kind, TOKENSAVE_CLI_BINARY);
    assert.deepEqual(fallback?.args, ["serve"]);

    assert.equal(resolveMcpServer({ platform: "linux", env: { PATH: "" } }), null);
  }));
