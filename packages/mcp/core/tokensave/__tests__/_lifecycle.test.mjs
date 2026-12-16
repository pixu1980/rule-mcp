/**
 * @module test/tokensave/lifecycle
 *
 * Contract for the TokenSave lifecycle tools (`tokensave_init`, `tokensave_sync`,
 * `tokensave_gain`, tokensave-mcp 0.2.7+). A structured lifecycle error is a real
 * failure, a missing server is unavailable, and any other refusal means the
 * server predates the tools, so the caller may use the legacy CLI.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { BUSY_CODES, callLifecycle, callLifecycleSync, decodeLifecycle, LIFECYCLE_TIMEOUT_MS } from "../_lifecycle.js";

const lifecycleError = (code, message) => JSON.stringify({ error: { code, message, action: "retry" } });

test("a successful call passes the absolute project path and the long timeout", async () => {
  const calls = [];
  const client = (name, args, options) => {
    calls.push({ name, args, options });

    return { ok: true, value: { status: "synced" } };
  };

  const result = await callLifecycle("sync", { force: true }, { projectDir: "/tmp/p", client });

  assert.deepEqual(result, { ok: true, value: { status: "synced" } });
  assert.equal(calls[0].name, "sync");
  assert.deepEqual(calls[0].args, { path: "/tmp/p", force: true });
  assert.equal(calls[0].options.projectDir, "/tmp/p");
  assert.equal(calls[0].options.timeoutMs, LIFECYCLE_TIMEOUT_MS);
  assert.equal(LIFECYCLE_TIMEOUT_MS, 300_000, "a first index builds the whole graph");
});

test("a structured lifecycle error is a failure with its code, never a fallback", () => {
  const result = decodeLifecycle({ ok: false, unavailable: true, kind: "tool", error: lifecycleError("INDEX_BUSY", "another process holds the sync lock") });

  assert.equal(result.ok, false);
  assert.equal(result.unsupported, undefined);
  assert.equal(result.code, "INDEX_BUSY");
  assert.match(result.reason, /sync lock/u);
  assert.ok(BUSY_CODES.has("INDEX_BUSY") && BUSY_CODES.has("LIFECYCLE_BUSY"), "both busy codes can be retried");
});

test("a server without the tool is unsupported, so the caller may fall back", () => {
  for (const error of ["unknown tool: tokensave_sync", "MCP error -32602: unknown tool: tokensave_init", "No TokenSave project here"]) {
    const result = decodeLifecycle({ ok: false, unavailable: true, error });

    assert.equal(result.ok, false);
    assert.equal(result.unsupported, true, error);
  }
});

test("no server and a timeout are not fallbacks", () => {
  const missing = decodeLifecycle({ ok: false, unavailable: true, code: "ENOENT", error: "tokensave-mcp not installed" });
  const slow = decodeLifecycle({ ok: false, unavailable: true, code: "ETIMEDOUT", error: "MCP tool call timed out" });

  assert.equal(missing.unavailable, true);
  assert.equal(missing.unsupported, undefined);
  assert.equal(slow.unsupported, undefined, "a timed-out sync must not start a second one through the CLI");
  assert.match(slow.reason, /timed out/u);
});

test("a relative project directory is resolved before it reaches the server, sync bridge included", () => {
  let path;

  callLifecycleSync(
    "gain",
    {},
    {
      projectDir: ".",
      client: (name, args) => {
        path = args.path;

        return { ok: true, value: {} };
      },
    },
  );

  assert.equal(path, process.cwd(), "the lifecycle tools refuse relative paths");
});

test("terminal color codes are stripped from a refusal before it reaches a report", () => {
  const error = JSON.stringify({ error: { code: "NON_GIT_TARGET", message: "\u001B[33mwarning:\u001B[0m '/tmp/x' is not inside a git repository." } });
  const result = decodeLifecycle({ ok: false, unavailable: true, kind: "tool", error });

  assert.equal(result.reason, "warning: '/tmp/x' is not inside a git repository.");
});
