/** Guardrail `sqlite-foreign-keys-on`: every connection enables foreign keys. */

import { isJsFile } from "./_data-sqlite-source.js";

const CONNECTION = /\bnew\s+(?:Database|DatabaseSync)\b|\bopenDatabase\s*\(|\bsqlite3\.Database\b|\bDatabase\.open\s*\(/u;
const FOREIGN_ON = /foreign_keys\s*=\s*(?:ON|1|TRUE)\b/iu;
const FOREIGN_OFF = /foreign_keys\s*=\s*(?:OFF|0|FALSE)\b/iu;

export const sqliteForeignKeysOn = {
  id: "sqlite-foreign-keys-on",
  label: "Foreign keys are enabled per connection",
  description: "SQLite foreign keys are off by default on every new connection. Enable PRAGMA foreign_keys = ON when opening or reusing each connection.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a SQLite connection file, skipping" };
    }
    const text = String(code);
    const opened = CONNECTION.test(text);
    if (!opened) return { pass: true, failCount: 0, detail: [] };
    const detail = [];
    if (FOREIGN_OFF.test(text)) detail.push("PRAGMA foreign_keys is OFF; enable foreign_keys = ON per connection");
    if (!FOREIGN_ON.test(text)) detail.push("connection opens without PRAGMA foreign_keys = ON; foreign keys are off by default");
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: 'Run PRAGMA foreign_keys = ON (or db.pragma("foreign_keys = ON")) on every opened and reused connection.',
    };
  },
};
