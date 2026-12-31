/** Guardrail `sql-migration-reversible`: migrations carry a down path and lock consideration. */

import { isSqlFile } from "./_data-sql-source.js";

const DOWN = /--\s*down\b|\bDOWNMIGRATION\b|\bDROP\s+TABLE\b|\bDROP\s+COLUMN\b|\bALTER\s+TABLE\b[^\n]*\bDROP\b|\brevert(?:ible)?\b|\brollback\b/iu;
const LOCK = /\block\b|\block_timeout\b|\bCONCURRENTLY\b|\bonline\b|\bstatement_timeout\b/iu;

export const sqlMigrationReversible = {
  id: "sql-migration-reversible",
  label: "Migrations are reversible and lock-aware",
  description:
    "A migration without a down path cannot be rolled back, and one that ignores locks blocks writes on a live table. State the down path and the locking consideration.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const detail = [];
    if (!DOWN.test(text)) detail.push("migration has no down path / rollback");
    if (!LOCK.test(text)) detail.push("migration states no locking consideration");
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add a down migration and state the lock plan (for example CONCURRENTLY or lock_timeout).",
    };
  },
};
