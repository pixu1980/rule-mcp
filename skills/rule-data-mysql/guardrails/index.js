/** The rules rule-data-mysql owns, in canonical order. */
import { mysqlIndexForeignKey } from "./_index-foreign-key.js";
import { mysqlInnodbOnly } from "./_innodb-only.js";
import { mysqlNoStaleSkillId } from "./_no-stale-skill-id.js";
import { mysqlOwnerNamed } from "./_owner-named.js";
import { mysqlUtf8mb4 } from "./_utf8mb4.js";

export const GUARDRAILS = [mysqlInnodbOnly, mysqlUtf8mb4, mysqlIndexForeignKey, mysqlOwnerNamed, mysqlNoStaleSkillId];
