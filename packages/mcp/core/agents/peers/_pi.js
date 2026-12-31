/**
 * @module core/agents/peers/pi
 *
 * The pi adapter: one session file per chat, read for the four answers the
 * contract asks. The header carries the session id and the project directory,
 * the name is the last `session_info` row, and a call is closed by the
 * `toolResult.toolCallId` that names it.
 *
 * pi has no shell hooks and no permission endpoint, so two answers are honest
 * and narrow: the transcript proves `working` when a call id has no result, and
 * everything else is `unknown`. `idle` arrives with the turn ledger of WS4.
 */

import { homedir } from "node:os";
import { join } from "node:path";

import { capabilityRows, modelDelivery, unsupportedCapability } from "./_contract.js";
import { PI_SESSIONS, readSessionAt, sessionAt, sessionFiles } from "./_pi-session.js";
import { runPiIntercomSend } from "./_pi-intercom-run.js";
import { createEnvelope } from "../_intercom-envelope.js";
import { checkSendGate } from "../_intercom-gate.js";
import { presenceOf, readPresence } from "./_pi-presence.js";
import { observePi } from "./_pi-observe.js";

/** The capability rows this host reports. */
const CAPABILITIES = capabilityRows({
  discover: "server",
  // WS4-T7 and WS12-T7: the extension this repository writes subscribes to pi's
  // own `input` and `agent_before_settle` events, so the host injects the
  // undelivered items and can continue a turn. Neither the model nor this server
  // makes that call, which is `hook`.
  pull: "hook",
  observe: "server",
  deliver: "server",
  wake: "model",
  // WS12-T12: a delivered message started a turn in an idle `--mode rpc` child
  // with no prompt from this server, so the host's own event is what activates a
  // worker. The server can send and cannot start a turn, which is `hook`.
  activate: "hook",
});
/**
 * The pi adapter, over one sessions root.
 *
 * `intercomRoot` is where the pi-intercom extension keeps its register. When it
 * is given and a record answers, the record decides the state: it carries the
 * host's own `busy` flag, which is the only proof of `idle` a pi session has.
 *
 * @param {{ home?: string, root?: string, intercomRoot?: string, now?: () => number, send?: Function }} [options]
 * @returns {object} an adapter that satisfies the contract
 */
export function createPiAdapter({
  home = homedir(),
  root = PI_SESSIONS,
  intercomRoot = join(home, ".pi", "agent", "intercom"),
  now = Date.now,
  send = runPiIntercomSend,
  workspace = process.cwd(),
  trust = null,
} = {}) {
  const dir = join(home, root);
  const presence = () => readPresence({ root: intercomRoot, now: now() });

  return {
    host: "pi",
    discover({ name, projectDir } = {}) {
      const wanted = String(name ?? "")
        .trim()
        .toLowerCase();

      if (wanted === "") {
        return { status: "none", reason: "no name was given" };
      }

      const live = presenceOf(presence(), { name, ...(projectDir && { projectDir }) });

      if (live.status === "ambiguous") {
        return { status: "ambiguous", candidates: live.candidates.map((record) => ({ sessionId: record.id, name: record.name, projectDir: record.cwd, file: record.socketPath })) };
      }

      if (live.status === "found") {
        const session = sessionAt(dir, { sessionId: live.record.sessionId });

        return {
          status: "found",
          session: { ...(session ?? { file: undefined, prompts: [], lastTurn: null }), sessionId: live.record.sessionId, name: live.record.name, projectDir: live.record.cwd },
        };
      }

      const hits = sessionFiles(dir)
        .map((candidate) => readSessionAt(candidate.file))

        .filter((session) => session !== null && session.name.toLowerCase() === wanted)

        .filter((session) => projectDir === undefined || session.projectDir === projectDir);

      if (hits.length === 1) {
        return { status: "found", session: hits[0] };
      }

      if (hits.length > 1) {
        return { status: "ambiguous", candidates: hits };
      }

      return { status: "none", reason: `no session named "${name}" in this project` };
    },
    observe(query = {}) {
      return observePi({ dir, query, presence, now });
    },
    deliver(session, item) {
      const name = session?.name ?? sessionAt(dir, session ?? {})?.name ?? "";

      if (name === "") {
        return unsupportedCapability("the peer has no name to address; pi-intercom sends by name");
      }

      if (trust) {
        const nowValue = typeof trust.now === "function" ? trust.now() : trust.now;
        const gate = checkSendGate({ store: trust.store, sender: trust.sender, recipient: name, kind: item?.kind ?? "message", ...(nowValue !== undefined && { now: nowValue }) });

        if (!gate.allowed) {
          return unsupportedCapability(gate.reason);
        }
      }

      // The item id is the idempotency key the extension validates, so a
      // retried delivery is answered without a second one (WS12-T3).
      const run = send({ to: name, text: item?.text, ...(item?.id && { id: item.id }), ...(item?.kind && { kind: item.kind }) });
      const envelope = createEnvelope({
        from: { name, sessionId: session.sessionId, workspace: session.workspace ?? session.projectDir ?? workspace },
        to: name,
        kind: item?.kind ?? "message",
        text: item?.text ?? "",
        ...(item?.id && { id: item.id }),
      });

      return run.accepted ? { executor: "server", envelope, run: () => ({ ...run, envelope }) } : unsupportedCapability(run.reason);
    },
    wake() {
      return modelDelivery("Run `intercom_peers` and wait until the peer reports idle before sending; pi has no idle notice");
    },
    capabilities() {
      // The socket host reports what it performs and names the rest.
      return CAPABILITIES;
    },
  };
}

export { PI_SESSIONS, readSessionAt } from "./_pi-session.js";
export { stateFromRows } from "./_pi-state.js";
