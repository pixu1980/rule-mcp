/** Guardrail `db-least-privilege`: runtime connections use a least-privilege role. */

import { isJsFile } from "./_data-source.js";

const ADMIN = /\b(?:user|username|role)\s*:\s*["'](?:postgres|root|admin|owner|superuser|sa)["']/iu;

export const dataDbLeastPrivilege = {
  id: "db-least-privilege",
  label: "Runtime connections use a least-privilege role",
  description: "An admin or owner role on the runtime connection can drop and alter data; use a dedicated least-privilege role.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a data code file, skipping" };
    }
    const match = ADMIN.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: [`runtime connection uses an admin or owner role (${match[0]}); least privilege is not applied (db-least-privilege)`],
      suggestion: "Create a dedicated role with only the privileges the runtime needs.",
    };
  },
};
