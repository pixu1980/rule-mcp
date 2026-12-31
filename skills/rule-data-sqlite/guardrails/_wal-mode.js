/** Guardrail `sqlite-wal-mode`: write-heavy application connections select WAL. */

// Boundary: this rule covers application connection setup (JS/TS); the
// retained backlog `sqlite-wal` covers raw SQL PRAGMA journal_mode statements.

import { isJsFile } from "./_data-sqlite-source.js";

const CONNECTION = /\bnew\s+(?:Database|DatabaseSync)\b|\bopenDatabase\s*\(|\bsqlite3\.Database\b|\bDatabase\.open\s*\(/u;
const WAL = /journal_mode\s*=\s*WAL\b/iu;
const NON_WAL = /journal_mode\s*=\s*(?!WAL\b)[A-Za-z_]+/iu;
const WRITE = /\.prepare\s*\(\s*["'`](?:INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)|\bINSERT\s+INTO\b|\bUPDATE\s+\w+\s+SET\b|\bDELETE\s+FROM\b/iu;

export const sqliteWalMode = {
  id: "sqlite-wal-mode",
  label: "Write-heavy SQLite setup uses WAL",
  description: "The default rollback journal serializes readers against the writer. Write-heavy local-first apps select PRAGMA journal_mode = WAL at connection setup.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a SQLite connection file, skipping" };
    }
    const text = String(code);
    if (!CONNECTION.test(text)) return { pass: true, failCount: 0, detail: [] };
    const detail = [];
    if (NON_WAL.test(text)) detail.push("journal_mode is not WAL; rollback journal blocks readers during writes");
    if (WRITE.test(text) && !WAL.test(text)) detail.push("write-heavy connection leaves journal_mode on the default rollback journal; select WAL");
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Set PRAGMA journal_mode = WAL once at connection setup for write-heavy databases.",
    };
  },
};
