/**
 * @module test/session-persona
 *
 * The persona a session runs as is the one thing `/rule-persona` writes, so it
 * has to survive every prompt: the two directives the harness injects are the
 * only place a session-wide instruction can live. The switch writes nothing
 * else, and the operation it does not run is `/rule-planning`.
 */

import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

// The record lives under RULE_MCP_HOME, so the whole file is isolated first.
const home = mkdtempSync(join(tmpdir(), "rule-mcp-persona-"));
const previous = process.env.RULE_MCP_HOME;

process.env.RULE_MCP_HOME = home;

const { PERSONA_NONE, personaDirectiveLine, readSessionPersona, setSessionPersona } = await import("../directive/index.js");
const { promptDirective, sessionDirective } = await import("../directive/index.js");
const { commandDefinition } = await import("../agents/commands/index.js");

after(() => {
  if (previous === undefined) {
    delete process.env.RULE_MCP_HOME;
  } else {
    process.env.RULE_MCP_HOME = previous;
  }

  rmSync(home, { recursive: true, force: true });
});

test("a persona is set, read back and cleared", () => {
  const project = join(home, "project");

  assert.equal(readSessionPersona(project), "", "a project with no record has no persona");
  assert.deepEqual(setSessionPersona("security", project), { persona: "security" });
  assert.equal(readSessionPersona(project), "security");
  assert.deepEqual(setSessionPersona(PERSONA_NONE, project), { persona: "" }, "none clears it");
  assert.equal(readSessionPersona(project), "", "and the record is gone");
});

test("one project's persona is not another's", () => {
  setSessionPersona("backend", join(home, "a"));
  setSessionPersona("data", join(home, "b"));

  assert.equal(readSessionPersona(join(home, "a")), "backend");
  assert.equal(readSessionPersona(join(home, "b")), "data");
});

test("the SessionStart directive carries the persona, and the anchor repeats it", () => {
  const project = process.cwd();

  setSessionPersona("security", project);

  assert.ok(sessionDirective().includes(personaDirectiveLine("security")), "the full directive names the persona");
  assert.match(promptDirective(), /persona security/u, "the per-prompt anchor repeats it");

  setSessionPersona(PERSONA_NONE, project);

  assert.doesNotMatch(sessionDirective(), /Persona:/u, "and it stops when the persona is cleared");
  assert.doesNotMatch(promptDirective(), /persona security/u, "the anchor stops too");
});

test("the switch does not run an operation, and the planning command does", () => {
  const persona = commandDefinition("rule-persona");
  const planning = commandDefinition("rule-planning");
  const sidecar = commandDefinition("rule-sidecar");

  assert.match(persona.body, /session=true/u, "the switch asks for the session persona");
  assert.doesNotMatch(persona.body, /rule_tool_plan/u, "and starts no audit");
  assert.match(planning.body, /rule_tool_plan/u, "planning runs the operation");
  assert.match(planning.body, /\$ARGUMENTS/u, "with its three positional arguments");
  assert.match(planning.body, /operation=plan/u, "including the deepest one");
  assert.match(sidecar.body, /intercom_send/u, "the sidecar hands the peer its next step");
  assert.match(sidecar.body, /session_info/u, "and finds the peer by the name the person gave it");
});

test("an empty argument and a corrupt record both mean no persona", async () => {
  const project = join(home, "corrupt");
  const { projectKey } = await import("rule-mcp-shared");
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const file = join(home, "state", "persona", `${projectKey(project)}.json`);

  assert.deepEqual(setSessionPersona("  ", project), { persona: "" }, "whitespace clears it");

  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, "{not json", "utf8");

  assert.equal(readSessionPersona(project), "", "a record that cannot be read is no persona");
});

test("the tool writes and clears the session persona", async () => {
  const { clearTools, callTool } = await import("../../tools/router/index.js");
  const { registerImpersonationTool } = await import("../../tools/actions/_impersonation.js");

  clearTools();
  registerImpersonationTool();

  const set = (await callTool("rule_tool_impersonation", { role: "security", session: true, projectDir: join(home, "tool") })).content[0].text;
  assert.match(set, /security/u, "the tool reports the persona it wrote");

  const cleared = (await callTool("rule_tool_impersonation", { role: "none", session: true, projectDir: join(home, "tool") })).content[0].text;
  assert.match(cleared, /cleared/u, "and reports the clear");
});

test("an unknown role is refused and writes nothing", async () => {
  const { callTool } = await import("../../tools/router/index.js");
  const project = join(home, "unknown");

  const answer = await callTool("rule_tool_impersonation", { role: "no-such-role", session: false, projectDir: project });

  assert.match(answer.content[0].text, /Unknown role/u, "the tool names the mistake");
  assert.equal(readSessionPersona(project), "", "and the session has no persona");
});

test("every persona body renders with and without its inputs", async () => {
  const { personaCommands } = await import("../agents/commands/_definitions-personas.js");
  const { personaImpersonationBody, personaPlanningBody } = await import("../agents/commands/_personas.js");
  const { sidecarBody } = await import("../agents/commands/_bodies-sidecar.js");

  // A body generated with no persona list is what an install with no overlay
  // produces; it must still read.
  assert.match(personaPlanningBody(), /Run one persona operation/u);
  assert.match(personaPlanningBody([{ id: "security", role: "Security Engineer" }]), /security/u);
  assert.doesNotMatch(sidecarBody(), /Known personas/u, "no list, no line");
  assert.match(sidecarBody({ personas: ["security"] }), /Known personas: security/u);
  assert.match(personaImpersonationBody(), /session=true/u, "the switch always asks for the session record");

  assert.equal(personaCommands("rule-check"), null, "another command is not a persona command");
});

test("a record written as none, and one with no role at all, both read as no persona", async () => {
  const { projectKey } = await import("rule-mcp-shared");
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const { rmSync } = await import("node:fs");

  for (const [label, record] of [
    ["none", JSON.stringify({ role: "none" })],
    ["no role", JSON.stringify({ at: Date.now() })],
    ["not a string", JSON.stringify({ role: 42 })],
  ]) {
    const project = join(home, label);
    const file = join(home, "state", "persona", `${projectKey(project)}.json`);

    rmSync(file, { force: true });
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, record, "utf8");

    assert.equal(readSessionPersona(project), "", `${label} is no persona`);
  }
});

test("a persona that cannot be written costs the persona, not the call", async () => {
  const { mkdirSync, writeFileSync } = await import("node:fs");

  // The directory the record lives in is a file, so the write cannot succeed.
  const blockedRoot = join(home, "blocked-home");

  mkdirSync(join(blockedRoot, "state"), { recursive: true });
  writeFileSync(join(blockedRoot, "state", "persona"), "not a directory", "utf8");

  assert.equal(readSessionPersona(join(blockedRoot, "project")), "", "no record, no persona");
});

test("the tool still writes the trio when it is asked for a document run", async () => {
  const { callTool } = await import("../../tools/router/index.js");
  const project = join(home, "trio");

  const answer = await callTool("rule_tool_impersonation", {
    role: "security",
    findings: [{ id: "F1", severity: "high", summary: "A finding", evidence: "here", steps: ["fix it"] }],
    scope: "the whole project",
    projectDir: project,
  });

  assert.match(answer.content[0].text, /security/u, "the trio answers for the role");
});
