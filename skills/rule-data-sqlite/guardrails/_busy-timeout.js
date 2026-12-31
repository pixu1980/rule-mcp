/** Guardrail `sqlite-busy-timeout`: connections set a nonzero busy timeout. */

import { isJsFile } from "./_data-sqlite-source.js";

const CONNECTION = /\bnew\s+(?:Database|DatabaseSync)\b|\bopenDatabase\s*\(|\bsqlite3\.Database\b|\bDatabase\.open\s*\(/u;
const TIMEOUT = /busy_timeout\s*=\s*(\d+)/iu;

export const sqliteBusyTimeout = {
  id: "sqlite-busy-timeout",
  label: "SQLite connections set busy_timeout",
  description: "Without a nonzero busy_timeout, a concurrent write fails immediately with SQLITE_BUSY. Set the timeout when opening or reusing each connection.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a SQLite connection file, skipping" };
    }
    const text = String(code);
    const opened = CONNECTION.test(text);
    if (!opened) return { pass: true, failCount: 0, detail: [] };
    const match = TIMEOUT.exec(text);
    if (!match) {
      return {
        pass: false,
        failCount: 1,
        detail: ["connection has no busy_timeout; concurrent writes fail immediately with SQLITE_BUSY"],
        suggestion: 'Set db.pragma("busy_timeout = 5000") when opening every connection.',
      };
    }
    if (Number(match[1]) === 0) {
      return {
        pass: false,
        failCount: 1,
        detail: ["busy_timeout is zero; lock contention fails immediately with SQLITE_BUSY"],
        suggestion: "Use a nonzero busy_timeout (for example 5000 ms).",
      };
    }
    return { pass: true, failCount: 0, detail: [] };
  },
};
