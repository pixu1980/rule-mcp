/**
 * @module core/agents/commands/definitions-personas
 *
 * The three persona commands, split out so the definitions file stays inside the
 * 150-line cap: the switch, the operation and the sidecar.
 */

import { activeRoles } from "../../review/roles/index.js";
import { PERSONA_DISPATCH_NAME } from "@mcp/prompts/_registry.js";
import { personaImpersonationBody, personaPlanningBody } from "./_personas.js";
import { sidecarBody } from "./_bodies-sidecar.js";
import { PLANNING_COMMAND, SIDECAR_COMMAND } from "./_names.js";

/**
 * The definition of one persona command, or null for any other name.
 *
 * @param {string} name
 * @returns {{ name: string, description: string, argumentHint: string, body: string }|null}
 */
export function personaCommands(name) {
  if (name === PERSONA_DISPATCH_NAME) {
    return {
      name,
      description: "Impersonate a persona for the rest of the session",
      argumentHint: "<persona|none>",
      body: personaImpersonationBody(),
    };
  }

  if (name === PLANNING_COMMAND) {
    return {
      name,
      description: "Run one persona operation: audit, review or plan",
      argumentHint: "<audit|review|plan> <persona> <prompt>",
      body: personaPlanningBody(activeRoles().map(({ id, role }) => ({ id, role }))),
    };
  }

  if (name === SIDECAR_COMMAND) {
    return {
      name,
      description: "Impersonate a persona and orchestrate a peer session",
      argumentHint: "<persona> <peer-session>",
      body: sidecarBody({ personas: activeRoles().map(({ id }) => id) }),
    };
  }

  return null;
}
