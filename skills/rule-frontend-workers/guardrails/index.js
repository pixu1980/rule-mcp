/** The rules rule-frontend-workers owns, in canonical order. */
import { workersAuxServed } from "./_aux-served.js";
import { workersListedInDispatcher } from "./_dispatcher-listed.js";
import { workersExamplesPassGuardrails } from "./_examples-pass-guardrails.js";
import { workersNoDuplicateBudgetNumbers } from "./_no-duplicate-budget-numbers.js";
import { workersNoStaleSkillId } from "./_no-stale-skill-id.js";
import { workerNoDom } from "./_no-dom.js";
import { workerTransferable } from "./_transferable.js";
import { workersOwnerNamed } from "./_owner-named.js";

export const GUARDRAILS = [
  workersExamplesPassGuardrails,
  workersAuxServed,
  workersListedInDispatcher,
  workersNoDuplicateBudgetNumbers,
  workersOwnerNamed,
  workersNoStaleSkillId,
  workerNoDom,
  workerTransferable,
];
