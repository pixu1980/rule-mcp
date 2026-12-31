/** Roster mutations require a verified peer at the prompt threshold from the trust store. */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const home = mkdtempSync(join(tmpdir(), "rule-mcp-roster-trust-"));
const saved = { RULE_MCP_HOME: process.env.RULE_MCP_HOME, RULE_MCP_STATE_DIR: process.env.RULE_MCP_STATE_DIR };
process.env.RULE_MCP_HOME = home;
delete process.env.RULE_MCP_STATE_DIR;

const { runTeamAction } = await import("../_actions.js");
const { createTeam, readTeam } = await import("../../../core/team/index.js");
const trust = await import("../../../core/agents/_intercom-trust.js");
const gate = await import("../../../core/agents/_intercom-gate.js");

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

function seed(repository, preset, grants) {
  let store = { preset, expiryDays: 30, peers: {}, grants: {} };
  for (const { name, sessionId, level } of grants) {
    store = trust.grantTrust(store, { name, sessionId, workspace: repository, level, days: 30, now: Date.now() });
  }
  trust.saveTrustStore(repository, store);
}

test("an unknown or below-threshold peer cannot change the roster and gets the send-gate shape", () => {
  assert.equal(typeof gate.checkRosterGate, "function", "expected checkRosterGate (Phase 5)");
  const repository = join(home, "roster-denied");
  mkdirSync(repository);
  createTeam({
    repository,
    id: "t1",
    lead: { host: "codex", runtime: "local", sessionId: null },
    members: [{ name: "worker", role: "backend", host: "pi", isolation: "worktree", worktree: "w" }],
  });
  const denied = runTeamAction({ action: "join", repository, teamId: "t1", host: "codex", runtime: "local", sessionId: "unknown-session" });
  assert.equal(denied.isError, true);
  assert.match(denied.text, /requires level 3/u);
  assert.match(denied.text, /missing level 3/u);
  assert.match(denied.text, /grant/u);
  assert.match(denied.text, /\.pi[\\/]intercom-trust\.json/u);
  assert.equal(readTeam(repository, "t1").lead.sessionId, null);

  seed(repository, "balanced", [{ name: "Low", sessionId: "low-session", level: 2 }]);
  const low = runTeamAction({ action: "join", repository, teamId: "t1", host: "codex", runtime: "local", sessionId: "low-session" });
  assert.equal(low.isError, true);
  assert.match(low.text, /missing level 3/u);
});

test("the prompt threshold comes from the preset: balanced 3, permissive 2", () => {
  assert.equal(typeof gate.checkRosterGate, "function", "expected checkRosterGate (Phase 5)");
  const repository = join(home, "roster-preset");
  mkdirSync(repository);
  createTeam({
    repository,
    id: "t1",
    lead: { host: "codex", runtime: "local", sessionId: null },
    members: [{ name: "worker", role: "backend", host: "pi", isolation: "worktree", worktree: "w" }],
  });
  const balanced = gate.checkRosterGate({ store: { preset: "balanced", expiryDays: 30, peers: {}, grants: {} }, sessionId: "peer", workspace: repository, action: "assign" });
  assert.equal(balanced.required, 3);
  const permissive = gate.checkRosterGate({ store: { preset: "permissive", expiryDays: 30, peers: {}, grants: {} }, sessionId: "peer", workspace: repository, action: "assign" });
  assert.equal(permissive.required, 2);
  seed(repository, "permissive", [{ name: "Member", sessionId: "member-2", level: 2 }]);
  const joined = runTeamAction({ action: "join", repository, teamId: "t1", host: "codex", runtime: "local", sessionId: "member-2" });
  assert.equal(joined.isError, false, joined.text);
});

test("assign, reassign, create, setup confirm and close are gated; a level 3 peer passes", () => {
  assert.equal(typeof gate.checkRosterGate, "function", "expected checkRosterGate (Phase 5)");
  const repository = join(home, "roster-ops");
  mkdirSync(repository);
  seed(repository, "balanced", [{ name: "Lead", sessionId: "lead-3", level: 3 }]);
  const created = runTeamAction({
    action: "create",
    repository,
    teamId: "ops",
    caller: "lead-3",
    lead: { host: "codex", runtime: "local", sessionId: "lead-3" },
    members: [{ name: "worker", role: "backend", host: "pi", isolation: "worktree", worktree: "w" }],
  });
  assert.equal(created.isError, false, created.text);
  const assigned = runTeamAction({ action: "assign", repository, teamId: "ops", caller: "lead-3", member: "worker", plan: "p", step: "WS1-T1" });
  assert.equal(assigned.isError, false, assigned.text);
  assert.equal(runTeamAction({ action: "reassign", repository, teamId: "ops", caller: "unknown", member: "worker", to: "worker" }).isError, true);
  const moved = runTeamAction({ action: "reassign", repository, teamId: "ops", caller: "lead-3", member: "worker", to: "worker" });
  assert.equal(moved.isError, false, moved.text);
  const setupRepo = join(home, "roster-setup");
  mkdirSync(setupRepo);
  mkdirSync(join(setupRepo, "w"));
  const selection = {
    action: "setup",
    repository: setupRepo,
    teamId: "s",
    lead: { host: "codex", runtime: "local", sessionId: "setup-low" },
    roles: { backend: ["src/"] },
    members: [{ name: "worker", role: "backend", host: "pi", isolation: "worktree", worktree: "w" }],
    confirm: true,
  };
  assert.equal(runTeamAction(selection).isError, true);
  seed(setupRepo, "balanced", [{ name: "Setup", sessionId: "setup-low", level: 3 }]);
  const setupAnswer = runTeamAction(selection);
  assert.equal(setupAnswer.isError, false, setupAnswer.text);
  assert.equal(runTeamAction({ action: "close", repository, teamId: "ops", caller: "unknown" }).isError, true);
  assert.equal(runTeamAction({ action: "close", repository, teamId: "ops", caller: "lead-3" }).isError, false);
  const saved = JSON.parse(readFileSync(join(repository, ".pi", "intercom-trust.json"), "utf8"));
  assert.ok(saved.audit.some((entry) => entry.action === "grant"));
});
