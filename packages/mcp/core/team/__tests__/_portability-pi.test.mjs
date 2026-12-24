/** WS12 portability: pi shared-tree refusal, worktree binding and the adapter's worktree directory. */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const home = mkdtempSync(join(tmpdir(), "rule-mcp-team-portability-pi-"));
const previousHome = process.env.HOME;
const previousProfile = process.env.USERPROFILE;
const previousState = process.env.RULE_MCP_HOME;
process.env.HOME = home;
process.env.USERPROFILE = home;
process.env.RULE_MCP_HOME = home;

const { bindMember, createTeam, readTeam } = await import("../index.js");

after(() => {
  process.env.HOME = previousHome;
  if (previousProfile === undefined) {
    delete process.env.USERPROFILE;
  } else {
    process.env.USERPROFILE = previousProfile;
  }
  if (previousState === undefined) {
    delete process.env.RULE_MCP_HOME;
  } else {
    process.env.RULE_MCP_HOME = previousState;
  }
  rmSync(home, { recursive: true, force: true });
});

const lead = { host: "pi", runtime: "local", sessionId: "pi-lead-1" };

test("a pi member in shared isolation is refused because pi has no worktree flag and no write gate is enforced", async () => {
  const { setupProblems } = await import("../_setup-validation.js");
  const repository = join(home, "repo-pi-shared");
  const member = { name: "pi-shared", role: "backend", host: "pi", runtime: "local", isolation: "shared" };

  assert.throws(
    () => createTeam({ repository, id: "t-pi-shared", lead, members: [member] }),
    (error) => /pi has no worktree flag/u.test(error.message) && /no write gate is enforced/u.test(error.message),
    "create refuses a shared pi member and names both facts",
  );

  const problems = setupProblems({ repository, teamId: "t-pi-shared", lead, roles: { backend: ["src/"] }, members: [member] }).join(" ");

  assert.match(problems, /pi has no worktree flag/u, "setup validation refuses the same row");
});

test("a pi member with worktree isolation is accepted and the binding carries the worktree path", async () => {
  const { setupProblems } = await import("../_setup-validation.js");
  const repository = join(home, "repo-pi-tree");
  const member = { name: "pi-tree", role: "backend", host: "pi", runtime: "local", isolation: "worktree", worktree: "w-pi" };

  mkdirSync(join(repository, "w-pi"), { recursive: true });

  assert.equal(setupProblems({ repository, teamId: "t-pi-tree", lead, roles: { backend: ["src/"] }, members: [member] }).length, 0, "a worktree pi member passes setup validation");

  createTeam({ repository, id: "t-pi-tree", lead, members: [member] });

  const bound = bindMember({ repository, teamId: "t-pi-tree", name: "pi-tree", host: "pi", runtime: "local", sessionId: "sess-pi-tree", worktree: join(repository, "w-pi") });

  assert.equal(bound.ok, true);
  assert.equal(bound.record.members[0].worktree, join(repository, "w-pi"), "the binding keeps the worktree path");
});

test("the pi adapter reports the worktree process directory of the bound member, not the main tree", async () => {
  const { createPiAdapter } = await import("../../agents/peers/_pi.js");
  const main = join(home, "repo-main");
  const worktree = join(home, "repo-main-w-pi");
  const peers = join(home, ".pi", "agent", "intercom", "peers");

  mkdirSync(peers, { recursive: true });
  writeFileSync(
    join(peers, "sess-pi-worktree.json"),
    JSON.stringify({ protocol: 1, id: "sess-pi-worktree", sessionId: "sess-pi-worktree", name: "pi-worker", cwd: worktree, pid: process.pid, busy: false, updatedAt: Date.now() }),
    "utf8",
  );

  const adapter = createPiAdapter({ home });
  const found = adapter.discover({ name: "pi-worker", projectDir: worktree });
  const fromMain = adapter.discover({ name: "pi-worker", projectDir: main });

  assert.equal(found.status, "found");
  assert.equal(found.session.projectDir, worktree, "the record cwd is the worktree the process runs in");
  assert.equal(fromMain.status, "none", "the main tree does not claim the worktree member");
});
