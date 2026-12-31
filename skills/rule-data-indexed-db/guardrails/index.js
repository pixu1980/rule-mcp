/** The rules rule-data-indexed-db owns, in canonical order. */
import { idbCompoundIndex } from "./_compound-index.js";
import { idbNoAwaitInTransaction } from "./_no-await-in-transaction.js";
import { idbNoStaleSkillId } from "./_no-stale-skill-id.js";
import { idbOwnerNamed } from "./_owner-named.js";
import { idbQuotaHandled } from "./_quota-handled.js";
import { idbVersionedSchema } from "./_versioned-schema.js";

export const GUARDRAILS = [idbVersionedSchema, idbNoAwaitInTransaction, idbQuotaHandled, idbCompoundIndex, idbOwnerNamed, idbNoStaleSkillId];
