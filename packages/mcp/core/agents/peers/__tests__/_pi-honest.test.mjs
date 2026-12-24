/** WS12-T4: a missing or stale registry record reads unknown, never ended; an explicit end event sets ended. */
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const { createPiAdapter } = await import("../_pi.js");

const homes = [];

after(() => {
  for (const home of homes) {
    rmSync(home, { recursive: true, force: true });
  }
});

const slug = (projectDir) => `--${projectDir.replace(/^\//, "").replaceAll("/", "-")}--`;
const row = (value) => JSON.stringify(value);

function piHome(projectDir, sessionId, register) {
  const home = mkdtempSync(join(tmpdir(), "rule-mcp-pi-honest-"));

  homes.push(home);
  const sessions = join(home, ".pi", "agent", "sessions", slug(projectDir));

  mkdirSync(sessions, { recursive: true });
  writeFileSync(
    join(sessions, `${sessionId}.jsonl`),
    [
      row({ type: "session", version: 3, id: sessionId, timestamp: "2026-12-07T12:00:00.000Z", cwd: projectDir }),
      row({ type: "session_info", name: "peer", timestamp: "2026-12-07T12:00:00.000Z" }),
    ].join("\n") + "\n",
    "utf8",
  );

  if (register) {
    const peers = join(home, ".pi", "agent", "intercom", "peers");

    mkdirSync(peers, { recursive: true });
    writeFileSync(
      join(peers, `${sessionId}.json`),
      JSON.stringify({ protocol: 1, id: sessionId, sessionId, name: "peer", cwd: projectDir, pid: process.pid, busy: false, updatedAt: register.updatedAt }),
      "utf8",
    );
  }

  return home;
}

test("a missing registry record answers unknown with no age, never ended", () => {
  const home = piHome("/projects/honest", "sess-missing", null);
  const state = createPiAdapter({ home, now: () => 1_000_000 }).observe({ sessionId: "sess-missing", projectDir: "/projects/honest" });

  assert.equal(state.state, "unknown");
  assert.equal("age" in state, false, "no record means no age to report");
  assert.notEqual(state.state, "ended", "silence is not an end event");
});

test("a stale registry record answers unknown with its age, never ended", () => {
  const home = piHome("/projects/honest", "sess-stale", { updatedAt: 1000 });
  const state = createPiAdapter({ home, now: () => 1_000_000 }).observe({ sessionId: "sess-stale", projectDir: "/projects/honest" });

  assert.equal(state.state, "unknown");
  assert.equal(state.age, 999_000, "the record age travels with the answer");
  assert.notEqual(state.state, "ended");
});

test("an explicit end event still sets ended", async () => {
  const { recordTurn } = await import("../../../session/_turns.js");
  const stateHome = mkdtempSync(join(tmpdir(), "rule-mcp-pi-ended-state-"));
  const previous = process.env.RULE_MCP_HOME;

  homes.push(stateHome);
  process.env.RULE_MCP_HOME = stateHome;

  try {
    const home = piHome("/projects/ended", "sess-ended", null);

    recordTurn("session-end", { session_id: "sess-ended", cwd: "/projects/ended" });

    const state = createPiAdapter({ home }).observe({ sessionId: "sess-ended", projectDir: "/projects/ended" });

    assert.equal(state.state, "ended", "an explicit event is the only thing that says ended");
    assert.equal(state.proof, "hook");
  } finally {
    if (previous === undefined) {
      delete process.env.RULE_MCP_HOME;
    } else {
      process.env.RULE_MCP_HOME = previous;
    }
  }
});
