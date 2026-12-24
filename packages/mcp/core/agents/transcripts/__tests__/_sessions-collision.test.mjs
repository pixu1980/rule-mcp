/** Slug collisions and empty projects in the session map: each project keeps only its own sessions. */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { listSessions } = await import("../index.js");
const { slugsFor } = await import("../_fs.js");
const home = mkdtempSync(join(tmpdir(), "rule-mcp-sessions-collision-home-"));

test.after(() => rmSync(home, { recursive: true, force: true }));

test("an empty project returns an empty map without inventing current", () => {
  const projectDir = mkdtempSync(join(tmpdir(), "rule-mcp-sessions-empty-"));
  const map = listSessions({ agent: "claude", projectDir, home });

  assert.deepEqual(map.sessions, []);
  assert.equal(map.currentUnknown, false);
  rmSync(projectDir, { recursive: true, force: true });
});

test("pi and claude sessions whose paths share one slug stay in their own project", () => {
  const base = mkdtempSync(join(tmpdir(), "rule-mcp-sessions-collide-"));
  const one = join(base, "app-one");
  const two = join(base, "app", "one");

  mkdirSync(one, { recursive: true });
  mkdirSync(two, { recursive: true });

  const piSlug = slugsFor(one).pi;

  assert.equal(piSlug, slugsFor(two).pi, "the two paths collide on one pi slug");

  const piDir = join(home, ".pi", "agent", "sessions", piSlug);

  mkdirSync(piDir, { recursive: true });
  writeFileSync(join(piDir, "p1.jsonl"), `${JSON.stringify({ type: "session", id: "p1", cwd: one })}\n`);
  writeFileSync(join(piDir, "p2.jsonl"), `${JSON.stringify({ type: "session", id: "p2", cwd: two })}\n`);

  assert.deepEqual(
    listSessions({ agent: "pi", projectDir: one, home }).sessions.map((session) => session.id),
    ["p1"],
    "pi keeps only the session whose recorded cwd is this project",
  );
  assert.deepEqual(
    listSessions({ agent: "pi", projectDir: two, home }).sessions.map((session) => session.id),
    ["p2"],
  );

  const claudeSlug = slugsFor(one).claude;

  assert.equal(claudeSlug, slugsFor(two).claude, "the two paths collide on one claude slug");

  const claudeDir = join(home, ".claude", "projects", claudeSlug);

  mkdirSync(claudeDir, { recursive: true });
  writeFileSync(join(claudeDir, "c1.jsonl"), `${JSON.stringify({ type: "user", cwd: one, message: { content: "a" } })}\n`);
  writeFileSync(join(claudeDir, "c2.jsonl"), `${JSON.stringify({ type: "user", cwd: two, message: { content: "b" } })}\n`);

  assert.deepEqual(
    listSessions({ agent: "claude", projectDir: one, home }).sessions.map((session) => session.id),
    ["c1"],
    "claude keeps only the session whose recorded cwd is this project",
  );
  assert.deepEqual(
    listSessions({ agent: "claude", projectDir: two, home }).sessions.map((session) => session.id),
    ["c2"],
  );

  rmSync(base, { recursive: true, force: true });
});

test("a session with no recorded cwd stays only in the slug directory the project maps to exactly", () => {
  const projectDir = join(home, "unlabelled", "project");
  const dir = join(home, ".pi", "agent", "sessions", slugsFor(projectDir).pi);

  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "legacy.jsonl"), "{}\n");

  assert.deepEqual(
    listSessions({ agent: "pi", projectDir, home }).sessions.map((session) => session.id),
    ["legacy"],
    "a file with no cwd in the exact slug directory stays",
  );
});
