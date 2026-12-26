/** The rules rule-frontend-vue owns, in canonical order. */
import { vueAuxServed } from "./_aux-served.js";
import { vueNoClassBinding } from "./_vue-no-class-binding.js";
import { vueNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { vueNoStaleSkillId } from "./_no-stale-skill-id.js";
import { vueOwnerNamed } from "./_owner-named.js";
import { vueScaffoldTerminated } from "./_scaffold-terminated.js";

export const GUARDRAILS = [vueNoClassBinding, vueNoDuplicateCoreRules, vueScaffoldTerminated, vueAuxServed, vueOwnerNamed, vueNoStaleSkillId];
