/** The rules rule-data-mongodb owns, in canonical order. */
import { mongodbEmbedVsReference } from "./_embed-vs-reference.js";
import { mongodbIndexMatchesQuery } from "./_index-matches-query.js";
import { mongodbNoStaleSkillId } from "./_no-stale-skill-id.js";
import { mongodbNoUnboundedArray } from "./_no-unbounded-array.js";
import { mongodbOperatorInjection } from "./_operator-injection.js";
import { mongodbOwnerNamed } from "./_owner-named.js";
import { mongoProjection } from "./_projection.js";
import { mongoEsrIndex } from "./_esr-index.js";

export const GUARDRAILS = [
  mongodbNoUnboundedArray,
  mongodbIndexMatchesQuery,
  mongodbEmbedVsReference,
  mongodbOperatorInjection,
  mongodbOwnerNamed,
  mongodbNoStaleSkillId,
  mongoProjection,
  mongoEsrIndex,
];
