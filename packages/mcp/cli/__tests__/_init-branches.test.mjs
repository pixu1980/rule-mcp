/** Branch coverage for the init report: tokensave outcomes, governance and recorder failures. */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { initProject, renderInit } from "../_init.js";
import { getProjectPaths } from "../paths/index.js";
import { makeRepo, remove } from "../../core/git/__tests__/_fixture.mjs";

const temp = () => mkdtempSync(join(tmpdir(), "rule-init-branches-"));
const clean = (dir) => rmSync(dir, { recursive: true, force: true });
const testHome = temp();
process.env.RULE_MCP_HOME = testHome;
test.after(() => clean(testHome));

test("initProject reports the plain project", () => {
  const dir = temp();
  try {
    const result = initProject({ projectDir: dir, tokensave: false, gitGovernance: false });
    assert.equal(result.created, true);
    assert.equal(result.tokensave, undefined);
    assert.equal(result.governance, undefined);
    assert.doesNotMatch(renderInit(result), /^Git:/mu);
    assert.match(renderInit(result), /^Release:/mu);
  } finally {
    clean(dir);
  }
});

test("initProject covers every tokensave outcome", () => {
  const unsupported = () => ({ ok: false, unsupported: true, reason: "unknown tool: tokensave_init" });
  const refusal = (reason) => () => ({ ok: false, code: "NON_GIT_TARGET", reason });
  const mustNotRun = () => {
    throw new Error("the CLI must not run");
  };
  const cases = [
    [{ probe: () => ({ available: true }), lifecycle: mustNotRun }, "existing"],
    [{ probe: () => ({ available: false }), lifecycle: () => ({ ok: true, value: { status: "initialized" } }), run: mustNotRun }, "initialized"],
    [{ probe: () => ({ available: false }), lifecycle: () => ({ ok: true, value: { status: "already_initialized" } }), run: mustNotRun }, "existing"],
    [{ probe: () => ({ available: false }), lifecycle: refusal("not a git working tree\npass allow_non_git"), run: mustNotRun }, "failed: not a git working tree"],
    [{ probe: () => ({ available: false }), lifecycle: () => ({ ok: false, unavailable: true, reason: "tokensave-mcp not installed" }) }, "not installed"],
    [{ probe: () => ({ available: false }), lifecycle: unsupported, tokensaveBinary: () => "ts", run: () => {} }, "initialized"],
    [
      {
        probe: () => ({ available: false }),
        lifecycle: unsupported,
        tokensaveBinary: () => "ts",
        run: () => {
          throw new Error("already initialized");
        },
      },
      "existing",
    ],
    [
      {
        probe: () => ({ available: false }),
        lifecycle: unsupported,
        tokensaveBinary: () => "ts",
        run: () => {
          throw new Error("boom");
        },
      },
      "failed: boom",
    ],
    [{ probe: () => ({ available: false }), lifecycle: unsupported, tokensaveBinary: () => {} }, "not installed"],
  ];
  for (const [options, expected] of cases) {
    const dir = temp();
    try {
      assert.equal(initProject({ projectDir: dir, gitGovernance: false, ...options }).tokensave, expected);
    } finally {
      clean(dir);
    }
  }
});

test("init asks tokensave_init for the project, not the CLI", () => {
  const dir = makeRepo();
  const calls = [];
  try {
    initProject({
      projectDir: dir,
      gitGovernance: false,
      probe: () => ({ available: false }),
      lifecycle: (name, args, options) => {
        calls.push({ name, args, options });
        return { ok: true, value: { status: "initialized" } };
      },
    });
    assert.deepEqual(calls, [{ name: "init", args: {}, options: { projectDir: dir } }]);
  } finally {
    remove(dir);
  }
});

test("initProject reports a governance failure", () => {
  const root = makeRepo();
  const hooks = join(root, ".git", "hooks");
  rmSync(hooks, { recursive: true, force: true });
  writeFileSync(hooks, "not a directory");
  try {
    const result = initProject({ projectDir: root, tokensave: false });
    assert.equal(result.governance.mechanism, "none");
    assert.match(result.governance.actions[0], /failed:/u);
  } finally {
    remove(root);
  }
});

test("initProject reports a recorder directory that cannot be created", () => {
  const dir = makeRepo();
  const { dir: recorder } = getProjectPaths(dir);
  mkdirSync(dirname(recorder), { recursive: true });
  writeFileSync(recorder, "not a directory");
  try {
    const result = initProject({ projectDir: dir, tokensave: false, gitGovernance: false });
    assert.equal(result.created, false);
    assert.match(renderInit(result), /could not be created/u);
  } finally {
    remove(dir);
  }
});

test("renderInit covers the governance and extras branches", () => {
  const none = renderInit({ projectDir: "/p", dir: "/d", created: true, tokensave: "existing", governance: { mechanism: "none", hooks: {}, actions: [] } });
  assert.match(none, /Git: {10}no git repository/u);
  const hooks = renderInit({
    projectDir: "/p",
    dir: "/d",
    created: true,
    governance: { mechanism: "husky", hooks: { "commit-msg": "ok" }, actions: ["one"] },
    dependencies: { unpinned: [] },
  });
  assert.match(hooks, /husky \(commit-msg ok\)/u);
  assert.match(hooks, /one/u);
});
