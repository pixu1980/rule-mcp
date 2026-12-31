/** Guardrail `idb-versioned-schema`: stores and indexes are created in onupgradeneeded. */

import { isJsFile } from "./_data-indexed-db-source.js";

const SCHEMA_CALL = /\b(?:createObjectStore|createIndex)\s*\(/gu;
const UPGRADE_CONTEXT = /onupgradeneeded|oldVersion|versionchange|\bupgrade\s*(?:Fn|\(|:|=)/iu;

export const idbVersionedSchema = {
  id: "idb-versioned-schema",
  label: "IndexedDB schema is versioned",
  description:
    "Object stores and indexes belong in the onupgradeneeded upgrade path, not in ad-hoc calls on an open database. Ad-hoc schema calls fail without a version bump or leave existing clients behind.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not an IndexedDB script, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(SCHEMA_CALL)) {
      const before = text.slice(Math.max(0, (match.index ?? 0) - 600), match.index ?? 0);
      if (!UPGRADE_CONTEXT.test(before)) {
        detail.push(`${match[0].replace(/\s*\($/u, "")} is called outside onupgradeneeded; schema must be versioned`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Create stores and indexes inside req.onupgradeneeded and raise the database version for every schema change.",
    };
  },
};
