/** @module core/agents/peers/pi-observe - the pi observe answer */

import { rows } from "../_peer-rows.js";
import { readTurn, turnState } from "../../session/_turns.js";
import { observed } from "./_contract.js";
import { presenceOf } from "./_pi-presence.js";
import { sessionAt } from "./_pi-session.js";
import { lastTurnOf, stateFromRows } from "./_pi-state.js";

/**
 * The state one pi session proves: the registry record first, then the ledger,
 * then the transcript. A missing record answers unknown; a stale one carries
 * its age.
 *
 * @param {{ dir: string, query?: object, presence: () => Array<object>, now?: () => number }} options
 * @returns {object}
 */
export function observePi({ dir, query = {}, presence, now = Date.now }) {
  const live = query.sessionId === undefined ? { status: "none" } : presenceOf(presence(), { sessionId: query.sessionId });
  const session = sessionAt(dir, query);
  const lastTurn = session === null ? null : lastTurnOf(rows(session.file));

  if (live.status === "found") {
    return live.record.stale
      ? observed("unknown", "none", { lastTurn, age: Math.max(0, now() - Number(live.record.updatedAt ?? 0)) })
      : observed(live.record.busy === true ? "working" : "idle", "hook", { lastTurn });
  }

  if (session === null) {
    return observed("unknown", "none", { lastTurn: null });
  }

  const turn = turnState(readTurn(session.projectDir, session.sessionId));

  if (turn.state === "working" || turn.state === "idle") {
    const record = readTurn(session.projectDir, session.sessionId);

    return observed(turn.state, "hook", { lastTurn, ...(record?.promptId && { batchId: record.promptId }) });
  }

  // WS12-T4: pi publishes no end event of its own, so only the ledger's
  // explicit session-end record may answer `ended`.
  if (turn.state === "ended") {
    return observed("ended", "hook", { lastTurn });
  }

  const state = stateFromRows(rows(session.file));

  return observed(state, state === "working" ? "transcript" : "none", { lastTurn });
}
