/** A spawned subagent inherits its parent's trust level in the same workspace (ADR 358). */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const home = mkdtempSync(join(tmpdir(), "rule-mcp-subagent-trust-"));
const saved = { RULE_MCP_HOME: process.env.RULE_MCP_HOME, RULE_MCP_STATE_DIR: process.env.RULE_MCP_STATE_DIR };
process.env.RULE_MCP_HOME = home;
delete process.env.RULE_MCP_STATE_DIR;

const { runTeamAction } = await import("../_actions.js");
const { createTeam, readTeam } = await import("../../../core/team/index.js");
const trust = await import("../../../core/agents/_intercom-trust.js");
const subagent = await import("../../../core/agents/_intercom-subagent-trust.js");

after(() => {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  rmSync(home, { recursive: true, force: true });
});

function seed(repository, preset, parentLevel) {
  let store = { preset, expiryDays: 30, peers: {}, grants: {} };
  store = trust.grantTrust(store, { name: "Parent", sessionId: "parent-1", workspace: repository, level: parentLevel, days: 30, now: Date.now() });
  trust.saveTrustStore(repository, store);
}

test("inheritTrust copies the parent level to the child identity in the same workspace", () => {
  assert.equal(typeof subagent.inheritTrust, "function", "expected inheritTrust (Phase 5)");
  const workspace = "/ws/inherit";
  const parent = { name: "Parent", sessionId: "parent-1", workspace };
  let store = trust.grantTrust({ preset: "balanced", expiryDays: 30, peers: {}, grants: {} }, { ...parent, level: 2, now: 0 });
  const inherited = subagent.inheritTrust(store, { parent, child: { name: "Child", sessionId: "child-1", workspace }, now: 1 });
  assert.equal(trust.trustLevel(inherited, { name: "Child", sessionId: "child-1", workspace }, { now: 2 }), 2);
  assert.equal(trust.trustLevel(inherited, { name: "Child", sessionId: "child-1", workspace: "/ws/other" }, { now: 2 }), 0);
  store = trust.grantTrust({ preset: "balanced", expiryDays: 30, peers: {}, grants: {} }, { name: "Nobody", sessionId: "no-1", workspace, level: 0, now: 0 });
  const zero = subagent.inheritTrust(store, { parent: { name: "Nobody", sessionId: "no-1", workspace }, child: { name: "Child", sessionId: "child-2", workspace }, now: 1 });
  assert.equal(trust.trustLevel(zero, { name: "Child", sessionId: "child-2", workspace }, { now: 2 }), 0);
});

test("spawn creates the child's trust entry from the parent and join transfers it", () => {
  assert.equal(typeof subagent.inheritTrust, "function", "expected inheritTrust (Phase 5)");
  const repository = join(home, "spawn-inherit");
  mkdirSync(repository);
  seed(repository, "balanced", 3);
  createTeam({
    repository,
    id: "team-inherit",
    lead: { host: "codex", runtime: "local", sessionId: "parent-1" },
    members: [{ name: "worker", role: "backend", host: "pi", isolation: "worktree", worktree: "w" }],
  });
  const spawned = runTeamAction({ action: "spawn", repository, teamId: "team-inherit", member: "worker", caller: "parent-1" });
  assert.equal(spawned.isError, false, spawned.text);
  const saved = JSON.parse(readFileSync(join(repository, ".pi", "intercom-trust.json"), "utf8"));
  assert.ok(
    Object.values(saved.grants ?? {}).some((entry) => entry.sessionId === "pending:team-inherit:worker" && entry.level === 3),
    "spawn records the pending child's inherited level",
  );
  const joined = runTeamAction({ action: "join", repository, teamId: "team-inherit", member: "worker", host: "pi", runtime: "local", sessionId: "child-1" });
  assert.equal(joined.isError, false, joined.text);
  assert.equal(readTeam(repository, "team-inherit").members[0].sessionId, "child-1");
  const after = JSON.parse(readFileSync(join(repository, ".pi", "intercom-trust.json"), "utf8"));
  assert.ok(Object.values(after.grants ?? {}).some((entry) => entry.sessionId === "child-1" && entry.level === 3));
});

test("a child inherits a lower parent level and is denied a roster action above it", () => {
  assert.equal(typeof subagent.inheritTrust, "function", "expected inheritTrust (Phase 5)");
  const repository = join(home, "spawn-lower");
  mkdirSync(repository);
  seed(repository, "permissive", 2);
  createTeam({
    repository,
    id: "team-lower",
    lead: { host: "codex", runtime: "local", sessionId: "parent-1" },
    members: [{ name: "worker", role: "backend", host: "pi", isolation: "worktree", worktree: "w" }],
  });
  const spawned = runTeamAction({ action: "spawn", repository, teamId: "team-lower", member: "worker", caller: "parent-1" });
  assert.equal(spawned.isError, false, spawned.text);
  const joined = runTeamAction({ action: "join", repository, teamId: "team-lower", member: "worker", host: "pi", runtime: "local", sessionId: "child-2" });
  assert.equal(joined.isError, false, joined.text);
  assert.equal(runTeamAction({ action: "assign", repository, teamId: "team-lower", caller: "child-2", member: "worker", plan: "p", step: "WS1-T1" }).isError, true);
});
