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
    note: "`@pixu1980/pi-intercom` provides both tools; `intercom_peers` says which session is idle.",
  },
  claude: {
    kind: "chat",
    peers: "ListAgents",
    send: "SendMessage",
    note: "Ask for one notice when the peer next goes idle: it arrives as a message, and that is your turn token.",
  },
  opencode: {
    kind: "api",
    peers: "the local server API",
    send: "the local server API",
    note: "The server exposes sessions and agents over HTTP, so the sidecar prompts the peer's session through the API instead of a chat tool.",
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

    lines.push(`- **${id}**: ${sentence} ${channel.note}`);
  }

  const others = without.length > 0 ? ` (${without.join(", ")})` : "";

  lines.push(`- Every other harness${others}: no chat-level channel. Coordinate through \`${OUTBOX}\`, one line per message, and say that you did.`);

  return lines.join("\n");
}
