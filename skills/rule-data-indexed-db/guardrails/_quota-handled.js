/** Guardrail `idb-quota-handled`: IndexedDB writes handle QuotaExceededError. */

import { isJsFile } from "./_data-indexed-db-source.js";

const WRITE_CALL = /\.(?:put|add)\s*\(/gu;
const QUOTA_BRANCH = /QuotaExceededError|quota/i;

export const idbQuotaHandled = {
  id: "idb-quota-handled",
  label: "IndexedDB quota failures are handled",
  description: "Browser storage quota is finite and shared across origins. A write path that never handles QuotaExceededError loses data silently when storage fills up.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an IndexedDB script, skipping" };
    }
    const text = String(code);
    const writes = [...text.matchAll(WRITE_CALL)].length;
    if (writes > 0 && !QUOTA_BRANCH.test(text)) {
      return {
        pass: false,
        failCount: 1,
        detail: ["IndexedDB write path has no QuotaExceededError branch; storage quota failures go unhandled"],
        suggestion: "Catch QuotaExceededError around writes and surface or retry with a user-visible quota message.",
      };
    }
    return { pass: true, failCount: 0, detail: [] };
  },
};
