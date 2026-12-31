/** The rules rule-data-postgresql owns, in canonical order. */
import { indexOnFk } from "./_index-on-fk.js";
import { postgresqlIndexForeignKey } from "./_index-foreign-key.js";
import { postgresqlJsonbNotRelational } from "./_jsonb-not-relational.js";
import { postgresqlNoSerial } from "./_no-serial.js";
import { postgresqlNoStaleSkillId } from "./_no-stale-skill-id.js";
import { postgresqlOwnerNamed } from "./_owner-named.js";
import { postgresqlPartitionKeyFirst } from "./_partition-key-first.js";

export const GUARDRAILS = [
  postgresqlIndexForeignKey,
  postgresqlNoSerial,
  postgresqlJsonbNotRelational,
  postgresqlPartitionKeyFirst,
  postgresqlOwnerNamed,
  postgresqlNoStaleSkillId,
  indexOnFk,
];
