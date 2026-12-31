/** Red suite for ai-mcp-token-validation: the MCP server accepts a bearer token without validating it. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-mcp-token-validation");
assert.ok(rule, "rule not found: ai-mcp-token-validation");
const check = (code, fileName = "src/mcp/server.ts") => rule.check(code, { fileName });
test("ai-mcp-token-validation rejects the violating sample", () => {
  const report = check('app.post("/mcp", (req, res) => {\n  const token = req.headers.authorization;\n  if (!token) return res.status(401).end();\n  handleMcp(req, res);\n});\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /mcp|token|validat|auth/i);
});
test("ai-mcp-token-validation accepts a clean sample and skips non-matching files", () => {
  assert.equal(
    check(
      'app.post("/mcp", (req, res) => {\n  const token = req.headers.authorization?.replace(/^Bearer /, "");\n  const session = verifyMcpToken(token);\n  if (!session) return res.status(401).end();\n  handleMcp(req, res);\n});\n',
    ).pass,
    true,
  );
  assert.match(
    rule.check('app.post("/mcp", (req, res) => {\n  const token = req.headers.authorization;\n  if (!token) return res.status(401).end();\n  handleMcp(req, res);\n});\n', {
      fileName: "README.md",
    }).note,
    /skip/i,
  );
});
