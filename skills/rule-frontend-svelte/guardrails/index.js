/** The rules rule-frontend-svelte owns, in canonical order. */
import { svelteAuxServed } from "./_aux-served.js";
import { svelteGuardrailIdsReal } from "./_guardrail-ids-real.js";
import { svelteNoClassDirective } from "./_svelte-no-class-directive.js";
import { svelteNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { svelteNoStaleFileRef } from "./_no-stale-file-ref.js";
import { svelteScaffoldTerminated } from "./_scaffold-terminated.js";

export const GUARDRAILS = [svelteNoClassDirective, svelteGuardrailIdsReal, svelteScaffoldTerminated, svelteAuxServed, svelteNoStaleFileRef, svelteNoDuplicateCoreRules];
