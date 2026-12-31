/** WS11 / WS12 portability: OpenCode session directory, join binding and shared-tree refusal. */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const home = mkdtempSync(join(tmpdir(), "rule-mcp-team-portability-oc-"));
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

test("sessionProjectDir answers an OpenCode session's own directory, and nothing for an unknown session", async () => {
  const { sessionProjectDir } = await import("../../agents/transcripts/_sessions.js");
  const id = "ses_ws11_dir";
  const dir = join(home, ".local", "share", "opencode", "storage", "session", "proj_1");

  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}.json`), JSON.stringify({ id, directory: "/projects/opencode-a" }));

  assert.equal(sessionProjectDir({ agent: "opencode", sessionId: id, home }), "/projects/opencode-a");
  assert.equal(sessionProjectDir({ agent: "opencode", sessionId: "ses_missing", home }), undefined);
});

test("a reserved OpenCode member binds the caller-chosen id and its worktree", async () => {
  const { createOpencodeAdapter } = await import("../../agents/peers/_opencode.js");
  const { fakeRuntime } = await import("../../agents/peers/__tests__/_opencode.fixture.mjs");
  const repository = join(home, "repo-opencode");
  const runtime = await fakeRuntime();
  const adapter = createOpencodeAdapter({ baseUrl: runtime.baseUrl });

  try {
    createTeam({
      repository,
      id: "t-open",
      lead,
      worktree: "w2",
      members: [{ name: "opencode-worker", role: "backend", host: "opencode", runtime: "local", isolation: "worktree" }],
    });

    const claimed = await adapter.claim({ id: "ses_ws11t1", title: "opencode-worker", projectDir: repository, role: "backend", peer: "pi-lead-1" });

    assert.equal(claimed.ok, true);

    const dir = join(home, ".local", "share", "opencode", "storage", "session", "proj_open");

    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "ses_ws11t1.json"), JSON.stringify({ id: "ses_ws11t1", directory: repository }));

    const bound = bindMember({ repository, teamId: "t-open", name: "opencode-worker", host: "opencode", runtime: "local", sessionId: claimed.sessionId, worktree: "w2" });
    const member = bound.record.members[0];

    assert.equal(member.sessionId, "ses_ws11t1", "the caller-chosen id is the bound identity");
    assert.equal(member.state, "active");
    assert.equal(member.worktree, "w2", "the worktree is bound explicitly");
  } finally {
    await runtime.close();
  }
});

test("a join whose OpenCode session lives in another project is refused and names it", () => {
  const repository = join(home, "repo-opencode-other");
  const elsewhere = "/projects/opencode-elsewhere";
  const dir = join(home, ".local", "share", "opencode", "storage", "session", "proj_other");

  createTeam({
    repository,
    id: "t-cross-open",
    lead,
    members: [{ name: "opencode-worker", role: "backend", host: "opencode", runtime: "local", isolation: "worktree" }],
  });

  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "ses_ws11_elsewhere.json"), JSON.stringify({ id: "ses_ws11_elsewhere", directory: elsewhere }));

  assert.throws(
    () => bindMember({ repository, teamId: "t-cross-open", name: "opencode-worker", host: "opencode", sessionId: "ses_ws11_elsewhere" }),
    new RegExp(elsewhere.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`), "u"),
    "the refusal names the project the session belongs to",
  );
  assert.equal(readTeam(repository, "t-cross-open").members[0].sessionId, null);
});

test("an opencode member in shared isolation is refused because no write gate is enforced", async () => {
  const { setupProblems } = await import("../_setup-validation.js");
  const repository = join(home, "repo-open-shared");
  const member = { name: "opencode-shared", role: "backend", host: "opencode", runtime: "local", isolation: "shared" };

  assert.throws(
    () => createTeam({ repository, id: "t-open-shared", lead, members: [member] }),
    (error) => /write gate is enforced/u.test(error.message) && /OpenCode/u.test(error.message),
    "create refuses a shared opencode member and names the missing write gate",
  );

  const problems = setupProblems({ repository, teamId: "t-open-shared", lead, roles: { backend: ["src/"] }, members: [member] }).join(" ");

  assert.match(problems, /write gate is enforced/u, "setup validation refuses the same row");
});

test("an opencode member with worktree isolation is accepted", async () => {
  const { setupProblems } = await import("../_setup-validation.js");
  const repository = join(home, "repo-open-tree");
  const member = { name: "opencode-tree", role: "backend", host: "opencode", runtime: "local", isolation: "worktree", worktree: "w9" };

  mkdirSync(join(repository, "w9"), { recursive: true });

  assert.equal(
    setupProblems({ repository, teamId: "t-open-tree", lead, roles: { backend: ["src/"] }, members: [member] }).length,
    0,
    "a worktree opencode member passes setup validation",
  );

  const created = createTeam({ repository, id: "t-open-tree", lead, members: [member] });

  assert.equal(created.members[0].isolation, "worktree");
});

test("sessionProjectDir follows the session's current directory after a move or worktree switch", async () => {
  const { sessionProjectDir } = await import("../../agents/transcripts/_sessions.js");
  const id = "ses_ws11_move";
  const file = join(home, ".local", "share", "opencode", "storage", "session", "proj_move", `${id}.json`);

  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, JSON.stringify({ id, directory: "/projects/before-move" }));
  assert.equal(sessionProjectDir({ agent: "opencode", sessionId: id, home }), "/projects/before-move");

  writeFileSync(file, JSON.stringify({ id, directory: "/projects/after-move" }));
  assert.equal(sessionProjectDir({ agent: "opencode", sessionId: id, home }), "/projects/after-move", "no stale cache: the current directory wins");
});
