/** The rules rule-meta-astro owns, in canonical order. */
import { metaNoDuplicateCoreRules } from "./_no-duplicate-core-rules.js";
import { metaNoStaleFileRef } from "./_no-stale-file-ref.js";
import { metaNoStaleSkillId } from "./_no-stale-skill-id.js";
import { metaOwnerNamed } from "./_owner-named.js";
import { metaRouterLinked } from "./_router-linked.js";
import { metaScaffoldTerminated } from "./_scaffold-terminated.js";

export const GUARDRAILS = [metaNoDuplicateCoreRules, metaNoStaleFileRef, metaNoStaleSkillId, metaOwnerNamed, metaRouterLinked, metaScaffoldTerminated];
