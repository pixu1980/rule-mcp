/**
 * @module core/agents/intercom
 *
 * How each harness lets two chats talk to each other, and what to do when it
 * has no channel.
 *
 * `/rule-sidecar` is the one command whose whole value depends on a mechanism
 * the repository does not own: a persona that never talks to the peer is a
 * persona talking to itself. Each harness solves it differently, so the table
 * below is the single place that states which tool a host has, and the body is
 * generated from it rather than written twice.
 *
 * The two native channels are documented by their owners:
 *
 * - pi: `@pixu1980/pi-intercom` adds `intercom_peers` and `intercom_send`.
 * - Claude Code: `ListAgents` finds the live sessions and `SendMessage` reaches
 *   one; a session can also be asked for one notice when it next goes idle,
 *   which is the turn token this command wants (Claude Code v2.1.236 or later).
 * - opencode: its server API lists sessions and agents, so a sidecar drives the
 *   peer through that instead of a chat tool. No Devin row: its API is not
 *   documented in this repository yet, and a row that guesses is worse than a
 *   host in the fallback list.
 *
 * A harness with no chat-level channel is not a dead end: the first sidecar run
 * in this repository coordinated through a file before any tool existed, and
 * that path still works.
 *
 * @see module:core/agents/commands/bodies-sidecar - the body that carries this
 */

/** The file a harness with no channel coordinates through. */
export const OUTBOX = "docs/sidecar/outbox.md";

/**
 * One entry per host that has a channel. Everything else falls back to
 * {@link OUTBOX}, and the test asserts that the two sets partition the catalog.
 *
 * @type {Record<string, { kind: "chat"|"api", peers: string, send: string, note: string }>}
 */
export const CHANNELS = {
  pi: {
    kind: "chat",
    peers: "intercom_peers",
    send: "intercom_send",
    note: "`@pixu1980/pi-intercom` provides both tools; `intercom_peers` says which session is idle. The upstream extension names the same call `intercom` and documents a local broker.",
    source: "https://github.com/nicobailon/pi-intercom",
  },
  claude: {
    kind: "chat",
    peers: "ListAgents",
    send: "SendMessage",
    note: "Ask for one notice when the peer next goes idle: it arrives as a message, and that is your turn token.",
    source: "https://code.claude.com/docs/en/cross-session-messaging",
  },
  codex: {
    kind: "api",
    peers: "the thread list of the SDK",
    send: "@openai/codex-sdk",
    note: "`codex.resumeThread(id).run(prompt)` continues the peer thread from outside its window.",
    source: "https://developers.openai.com/codex/sdk",
  },
  devin: {
    kind: "api",
    peers: "the REST session list",
    send: "the REST sessions API or its ACP WebSocket",
    note: "`wss://api.devin.ai/acp/live` streams a session over the Agent Client Protocol; the REST v3 sessions endpoints create and query them.",
    source: "https://docs.devin.ai/api-reference/overview",
  },
  opencode: {
    kind: "api",
    peers: "the agent list of the server API",
    send: "the sessions API",
    note: "The server exposes sessions and agents over HTTP, so the sidecar prompts the peer's session through the API instead of a chat tool.",
    source: "https://opencode.ai/docs/build/api",
  },
};

/**
 * The channel a host has, or null when it has none.
 *
 * @param {string} hostId
 * @returns {{ kind: "chat"|"api", peers: string, send: string, note: string }|null}
 */
export function intercomFor(hostId) {
  return CHANNELS[(hostId ?? "").toLowerCase()] ?? null;
}

/**
 * The paragraph the sidecar body carries: one line per channel, and the fallback.
 *
 * @param {string[]} [hostIds] - the catalog, so a host with no entry is named
 * @returns {string}
 */
export function intercomSection(hostIds) {
  const lines = ["Which channel you have depends on the harness. Use the one that names yours, and do not invent one:"];
  const named = new Set(Object.keys(CHANNELS));
  const without = (hostIds ?? []).filter((id) => !named.has(id));

  for (const [id, channel] of Object.entries(CHANNELS)) {
    const sentence = channel.kind === "chat" ? `\`${channel.send}\` sends and \`${channel.peers}\` discovers.` : `no chat tool: you drive ${channel.send} yourself.`;

    lines.push(`- **${id}**: ${sentence} ${channel.note} (${channel.source})`);
  }

  const others = without.length > 0 ? ` (${without.join(", ")})` : "";

  lines.push(`- Every other harness${others}: no chat-level channel. Coordinate through \`${OUTBOX}\`, one line per message, and say that you did.`);

  return lines.join("\n");
}

/**
 * The hosts whose documentation was opened, and what it said about a channel.
 *
 * A row in {@link CHANNELS} needs a page that loaded and names the mechanism. A
 * host here either documents no inter-session messaging or could not be reached
 * from the machine that ran the search, and both answers are recorded instead of
 * guessed: the fallback list is where a host without a channel belongs, and a
 * second pass starts from this map rather than from the same dead ends.
 *
 * @type {Record<string, { source: string, found: string }>}
 */
export const LOOKED_AT = {
  cline: { source: "https://docs.cline.bot", found: "no cross-session messaging documented" },
  roo: { source: "https://docs.roocode.com", found: "not searched" },
  kiro: { source: "https://kiro.dev/docs", found: "no cross-session messaging documented" },
  droid: { source: "https://docs.factory.ai/", found: "no cross-session messaging on the page that loaded" },
  zed: { source: "https://zed.dev/docs/agents", found: "unreachable: HTTP 404 from this machine" },
  cursor: { source: "https://cursor.com/docs", found: "unreachable: HTTP 404 and a redirect away from the docs" },
  antigravity: { source: "https://antigravity.google/docs", found: "unreachable: the page returned no text" },
  vibe: { source: "https://docs.mistral.ai", found: "not searched" },
  grok: { source: "https://docs.x.ai", found: "not searched" },
  kimi: { source: "https://platform.moonshot.ai/docs", found: "not searched" },
  kilo: { source: "https://kilocode.ai/docs", found: "not searched" },
  qwen: { source: "https://github.com/QwenLM/qwen-code", found: "not searched" },
  gemini: { source: "https://github.com/google-gemini/gemini-cli", found: "not searched" },
  copilot: { source: "https://docs.github.com/en/copilot", found: "not searched" },
  vscode: { source: "https://code.visualstudio.com/docs/copilot/overview", found: "not searched" },
  jetbrains: { source: "https://www.jetbrains.com/help/ai-assistant/", found: "not searched" },
  neovim: { source: "https://neovim.io/doc/", found: "not searched" },
  emacs: { source: "https://www.gnu.org/software/emacs/manual/", found: "not searched" },
};
