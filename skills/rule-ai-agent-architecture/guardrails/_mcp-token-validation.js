/** Guardrail `ai-mcp-token-validation`: MCP servers validate bearer tokens before serving. */

import { isJsFile } from "./_ai-agent-source.js";

// Source: MCP Security Best Practices.
const MCP = /["'`]\/mcp\b|new\s+McpServer\b|from\s+["']@modelcontextprotocol\/sdk/u;
const TOKEN = /headers\.authorization|bearer\s+|access_token/iu;
const VALIDATES = /verifyMcpToken|verifyToken|validateToken|jwt\.verify|introspect|authProvider\.verify|oidc\.verify/iu;

export const aiMcpTokenValidation = {
  id: "ai-mcp-token-validation",
  label: "MCP servers validate bearer tokens",
  description: "An MCP server that accepts a bearer token without validating it hands tools to any caller who sends a header (MCP Security Best Practices).",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an MCP server file, skipping" };
    }
    const text = String(code);
    if (!MCP.test(text) || !TOKEN.test(text) || VALIDATES.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["MCP server accepts a bearer token without validating it (ai-mcp-token-validation)"],
      suggestion: "Verify the bearer token (signature, issuer, audience, expiry) before dispatching any MCP tool.",
    };
  },
};
