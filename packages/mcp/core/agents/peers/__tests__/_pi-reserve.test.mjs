/** WS12-T1: pi reserving a caller-chosen session id, refusing a live holder, allowing a stale one. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

test("a pi worker reserves the caller-chosen session id and binds the name from --name or PI_INTERCOM_NAME", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { piWorkerSpawn } = await import("../_pi-spawn.js");
  const root = mkdtempSync(join(tmpdir(), "rule-mcp-pi-reserve-"));

  try {
    const named = piWorkerSpawn({ sessionId: "intercom-backend", name: "intercom backend", prompt: "read the ledger", root });

    assert.equal(named.ok, true);
    assert.deepEqual(named.args.slice(0, 4), ["--session-id", "intercom-backend", "--name", "intercom backend"], "the id and the name are chosen before the process starts");
    assert.equal(named.env.PI_INTERCOM_NAME, "intercom backend", "the extension reads the same name from the environment");

    const anonymous = piWorkerSpawn({ sessionId: "intercom-qa", prompt: "read the ledger", root });

    assert.equal(anonymous.ok, true);
    assert.equal(anonymous.args.includes("--name"), false);
    assert.equal("PI_INTERCOM_NAME" in anonymous.env, false, "no name, no environment name");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a second live pi process claiming the same session id is refused, naming the id", async () => {
  const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { piWorkerSpawn } = await import("../_pi-spawn.js");
  const root = mkdtempSync(join(tmpdir(), "rule-mcp-pi-live-"));
  const peers = join(root, "peers");

  try {
    mkdirSync(peers, { recursive: true });
    writeFileSync(
      join(peers, "intercom-live.json"),
      JSON.stringify({
        protocol: 1,
        id: "intercom-live",
        sessionId: "intercom-live",
        name: "live worker",
        cwd: "/projects/a",
        pid: process.pid,
        busy: false,
        updatedAt: Date.now(),
      }),
      "utf8",
    );

    const refused = piWorkerSpawn({ sessionId: "intercom-live", name: "second worker", prompt: "read the ledger", root });

    assert.equal(refused.ok, false);
    assert.match(refused.reasons.join(" "), /intercom-live/u, "the refusal names the id");
    assert.match(refused.reasons.join(" "), /live/u);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a stale pi record does not block a new reservation, only a live one", async () => {
  const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { piReservationRefusal, piWorkerSpawn } = await import("../_pi-spawn.js");
  const root = mkdtempSync(join(tmpdir(), "rule-mcp-pi-stale-"));
  const peers = join(root, "peers");
  const now = 1_000_000;

  try {
    mkdirSync(peers, { recursive: true });
    writeFileSync(
      join(peers, "intercom-stale.json"),
      JSON.stringify({ protocol: 1, id: "intercom-stale", sessionId: "intercom-stale", name: "old worker", cwd: "/projects/a", pid: process.pid, busy: false, updatedAt: 1000 }),
      "utf8",
    );

    assert.equal(piReservationRefusal({ root, sessionId: "intercom-stale", now }), null, "a stale record is a suspicion, not a live holder");
    assert.equal(piWorkerSpawn({ sessionId: "intercom-stale", prompt: "read the ledger", root, now }).ok, true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
