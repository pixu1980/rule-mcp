/** The rules rule-frontend-solidjs owns, in canonical order. */
import { solidjsAuxServed } from "./_aux-served.js";
import { solidjsGuardrailIdsReal } from "./_guardrail-ids-real.js";
import { solidjsNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { solidjsNoPropsDestructuring } from "./_no-props-destructuring.js";
import { solidjsNoStaleFileRef } from "./_no-stale-file-ref.js";
import { solidjsScaffoldTerminated } from "./_scaffold-terminated.js";

export const GUARDRAILS = [solidjsNoPropsDestructuring, solidjsGuardrailIdsReal, solidjsScaffoldTerminated, solidjsAuxServed, solidjsNoStaleFileRef, solidjsNoDuplicateCoreRules];
