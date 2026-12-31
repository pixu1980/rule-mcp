/** Guardrail `migration-down`: a migration carries a down or rollback path (lock safety stays with migration-safety). */

import { isJsFile } from "./_data-source.js";

const UP = /\b(?:export\s+)?(?:async\s+)?function\s+up\s*\(|\bmigrate\s*\(/u;
const DOWN = /\b(?:export\s+)?(?:async\s+)?function\s+down\s*\(|\b(?:rollback|revert)\s*\(|\bdown\s*:/u;

export const dataMigrationDown = {
  id: "migration-down",
  label: "Migrations carry a down or rollback path",
  description: "A migration with no down path cannot be reversed. Lock and rollback safety stays with migration-safety.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!isJsFile(fileName) || !/migration/iu.test(fileName)) {
      return { pass: true, note: "Not a migration file, skipping" };
    }
    const text = String(code);
    if (!UP.test(text) || DOWN.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["migration has an up path with no down or rollback path (migration-down)"],
      suggestion: "Add a down/rollback function that reverses the migration; migration-safety owns lock and transaction safety.",
    };
  },
};
