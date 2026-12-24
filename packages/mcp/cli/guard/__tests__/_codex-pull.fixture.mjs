/** Shared harness for the Codex pull tests: one sandbox home, a guard runner and a team factory. */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function codexPullHarness() {
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-guard-codex-pull-"));
  const previous = process.env.RULE_MCP_HOME;
  const previousHost = process.env.RULE_MCP_HOOK_HOST;

  process.env.RULE_MCP_HOME = home;

  const { runGuard } = await import("../index.js");
  const team = await import("../../../core/team/index.js");
  const { acknowledgeItems, bindMember, createTeam, item, readTeam, writeTeam } = team;
  const repository = join(home, "repo");

  async function run(kind, payload) {
    let out = "";

    process.env.RULE_MCP_HOOK_HOST = "codex";

    try {
      await runGuard(kind, { payload, write: (text) => (out += text) });
    } finally {
      if (previousHost === undefined) {
        delete process.env.RULE_MCP_HOOK_HOST;
      } else {
        process.env.RULE_MCP_HOOK_HOST = previousHost;
      }
    }

    return JSON.parse(out);
  }

  function teamWithItems(teamId, sessionId, ids) {
    createTeam({
      repository,
      id: teamId,
      lead: { host: "pi", runtime: "local", sessionId: "pi-lead-1" },
      members: [{ name: "codex-worker", role: "backend", host: "codex", runtime: "local", isolation: "worktree" }],
    });
    bindMember({ repository, teamId, name: "codex-worker", host: "codex", runtime: "local", sessionId });

    const record = readTeam(repository, teamId);
    const members = record.members.map((member) => ({
      ...member,
      items: ids.map((id) => item({ id, kind: "assignment", text: `read ${id}` })),
    }));

    writeTeam(repository, { ...record, members });
  }

  function cleanup() {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }

    if (previousHost === undefined) {
      delete process.env.RULE_MCP_HOOK_HOST;
    } else {
      process.env.RULE_MCP_HOOK_HOST = previousHost;
    }

    rmSync(home, { recursive: true, force: true });
  }

  return { acknowledgeItems, cleanup, readTeam, repository, run, teamWithItems };
}
