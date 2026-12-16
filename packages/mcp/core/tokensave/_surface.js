/**
 * @module core/tokensave/surface
 *
 * The TokenSave MCP tools this server calls, and where.
 *
 * `rule-mcp` talks to `tokensave-mcp` (or `tokensave serve`) over MCP stdio.
 * The map is the audit trail: a reader can see which slice of the MCP surface
 * `rule-mcp` depends on without reading every module, and the test beside it
 * fails when a call is added, renamed, or orphaned without the map following.
 *
 * @see module:core/tokensave/client - the MCP stdio call
 * @see module:core/tokensave/graph - the checklist of tools a persona may run
 */

/** The executable MCP tools, by the module that calls them. */
export const TOKENSAVE_SURFACE = {
  "core/tokensave/_files.js": ["files"],
  "core/tokensave/_routing.js": ["search"],
  "core/tokensave/_changes.js": ["commit_context", "diff_context", "log"],
  "core/tokensave/_edit.js": ["str_replace"],
  "core/tokensave/_memory.js": ["record_decision", "session_recall"],
  "core/tokensave/_probe.js": ["status"],
  "core/tokensave/_insights.js": ["status", "affected", "runtime"],
  "core/tokensave/_ledger.js": ["gain", "status"],
  "core/tokensave/_sync.js": ["sync"],
  "cli/_init-tokensave.js": ["init"],
  "core/guardrails/project/_checks.js": ["circular", "health", "dead_code", "unsafe_patterns", "unused_imports", "redundancy", "diagnostics"],
};

/**
 * TokenSave CLI subcommands rule-mcp still runs, all in one temporary module.
 *
 * They run only when the MCP server does not define the matching lifecycle tool
 * (a host on tokensave-mcp older than 0.2.7). Empty this map, and delete the
 * module, once the supported hosts ship the lifecycle tools.
 */
export const TOKENSAVE_COMMANDS = {
  "core/tokensave/_legacy-cli.js": ["init", "sync"],
};

/** Every executable tool name, deduplicated. */
export function tokensaveToolNames() {
  return [...new Set(Object.values(TOKENSAVE_SURFACE).flat())].sort();
}
