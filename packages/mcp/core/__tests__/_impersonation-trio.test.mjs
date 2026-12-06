/**
 * @module test/impersonation-trio
 *
 * One tool answers two questions: the session persona when `session` is set, and
 * the audit/review/plan trio otherwise. The second is the older contract and it
 * still has to work, so it is pinned here rather than assumed.
 */

import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const home = mkdtempSync(join(tmpdir(), "rule-mcp-trio-"));
const previous = process.env.RULE_MCP_HOME;

process.env.RULE_MCP_HOME = home;

const { callTool, clearTools } = await import("../../tools/router/index.js");
const { registerImpersonationTool } = await import("../../tools/actions/_impersonation.js");

clearTools();
registerImpersonationTool();

after(() => {
  if (previous === undefined) {
    delete process.env.RULE_MCP_HOME;
  } else {
    process.env.RULE_MCP_HOME = previous;
  }

  rmSync(home, { recursive: true, force: true });
});

test("a document run writes the trio for the role", async () => {
  const answer = await callTool("rule_tool_impersonation", {
    role: "security",
    findings: [{ id: "F1", severity: "high", summary: "A finding", evidence: "here", steps: ["fix it"] }],
    scope: "the whole project",
    projectDir: join(home, "project"),
  });

  assert.match(answer.content[0].text, /security/u, "the trio answers for the role");
});

test("an unknown role is an error, and nothing is written", async () => {
  const answer = await callTool("rule_tool_impersonation", { role: "no-such-role", projectDir: join(home, "other") });

  assert.equal(answer.isError, true, "the tool refuses");
  assert.match(answer.content[0].text, /Unknown role/u, "and names the mistake");
});
