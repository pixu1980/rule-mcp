/** Target-only routing prompts are measured in the full union, not the base universe. */
import { strict as assert } from "node:assert";
import test from "node:test";

process.env.RULE_MCP_NO_TELEMETRY = "1";
process.env.RULE_MCP_NO_AUTOUPDATE = "1";
process.env.RULE_MCP_NO_CACHE = "1";
delete process.env.RULE_MCP_SKILL_UNIVERSE;

const { loadAllSkills } = await import("../index.js");
const { callTool } = await import("../../../tools/router/index.js");
const { PLATFORM_ROUTING_CORPUS } = await import("../../../../../scripts/__tests__/fixtures/platform-routing-corpus.mjs");

await loadAllSkills(true);

test("target-only routing prompts reach their leaf in the full union", async () => {
  const entries = PLATFORM_ROUTING_CORPUS.filter((entry) => entry.targetOnly);
  for (const entry of entries) {
    const answer = JSON.parse((await callTool("rule_tool", { prompt: entry.prompt })).content[0].text);
    assert.ok(answer.route.includes(entry.expect), `${entry.prompt} -> ${answer.route}; wanted ${entry.expect}`);
  }
});
