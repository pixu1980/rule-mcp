/** The rules rule-data-sql owns, in canonical order. */
import { sqlIndexForeignKey } from "./_index-foreign-key.js";
import { sqlMigrationReversible } from "./_migration-reversible.js";
import { sqlNoSelectStar } from "./_no-select-star.js";
import { sqlNoStaleSkillId } from "./_no-stale-skill-id.js";
import { sqlOwnerNamed } from "./_owner-named.js";
import { sqlVersionSingleSource } from "./_version-single-source.js";

export const GUARDRAILS = [sqlNoSelectStar, sqlMigrationReversible, sqlIndexForeignKey, sqlVersionSingleSource, sqlOwnerNamed, sqlNoStaleSkillId];
