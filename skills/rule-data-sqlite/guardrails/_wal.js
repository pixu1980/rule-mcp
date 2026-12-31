/** Guardrail `sqlite-wal` (retained backlog): raw SQL PRAGMA journal_mode uses WAL. */

// Boundary: retained backlog id covering explicit PRAGMA journal_mode in raw
// SQL setup/migration files; `sqlite-wal-mode` covers application connection
// setup in JS/TS.

import { isSqlFile } from "./_data-sqlite-source.js";

const JOURNAL = /PRAGMA\s+journal_mode\s*=\s*([A-Za-z_]+)\s*;/giu;

export const sqliteWal = {
  id: "sqlite-wal",
  label: "Raw SQL journal_mode uses WAL",
  description: "A raw SQL setup or migration script must not leave the database on the default rollback journal; select PRAGMA journal_mode = WAL.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(JOURNAL)) {
      if (match[1].toUpperCase() !== "WAL") {
        detail.push(`PRAGMA journal_mode = ${match[1]}; use WAL instead of the rollback journal`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use PRAGMA journal_mode = WAL in SQLite setup and migration scripts.",
    };
  },
};
