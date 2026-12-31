/** Roster trust gate and spawn inheritance for team tool actions. */
import { checkRosterGate } from "../../core/agents/_intercom-gate.js";
import { inheritTrust, transferInheritedGrant } from "../../core/agents/_intercom-subagent-trust.js";
import { loadTrustStore, saveTrustStore } from "../../core/agents/_intercom-trust.js";

const ROSTER_ACTIONS = new Set(["setup", "create", "join", "assign", "reassign", "close"]);

/** The refusal for a gated roster action, or null when it may run. */
export function rosterTrustRefusal({ repository, action, arguments_ }) {
  if (!ROSTER_ACTIONS.has(action) || (action === "setup" && arguments_?.confirm !== true)) {
    return null;
  }

  let store = loadTrustStore(repository);
  let saveAfter = false;

  if (action === "join") {
    const transfer = transferInheritedGrant(store, {
      teamId: arguments_.teamId,
      member: arguments_.member,
      sessionId: arguments_.sessionId,
      workspace: repository,
    });
    store = transfer.store;
    saveAfter = transfer.transferred;
  }

  const sessionId = action === "join" ? arguments_.sessionId : (arguments_.caller ?? arguments_.lead?.sessionId);
  const verdict = checkRosterGate({ store, sessionId, workspace: repository, action });

  if (!verdict.allowed) {
    return verdict.reason;
  }

  if (saveAfter) {
    saveTrustStore(repository, store);
  }

  return null;
}

/** On spawn, create the pending child grant from the parent's level in the same workspace. */
export function inheritOnSpawn({ repository, teamId, member, parentSessionId }) {
  if (!member || !parentSessionId) {
    return;
  }

  const store = loadTrustStore(repository);
  const next = inheritTrust(store, {
    parent: { name: "parent", sessionId: parentSessionId, workspace: repository },
    child: { name: member, sessionId: `pending:${teamId}:${member}`, workspace: repository },
  });

  if ((next.audit ?? []).length !== (store.audit ?? []).length) {
    saveTrustStore(repository, next);
  }
}
