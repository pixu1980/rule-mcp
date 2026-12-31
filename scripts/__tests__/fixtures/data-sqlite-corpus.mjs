/** Labeled pairs for the six rule-data-sqlite guardrails. */

const SKILL = "rule-data-sqlite";
const DB = "src/db/connect.js";
const BODY = "skills/rule-data-sqlite/SKILL.md";
const SETUP = "migrations/001_setup.sql";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const DATA_SQLITE_CORPUS = [
  {
    rule: "sqlite-foreign-keys-on",
    skill: SKILL,
    label: "bad",
    fileName: DB,
    why: "the connection opens without PRAGMA foreign_keys = ON",
    code: 'const db = new Database("app.db");\n',
  },
  {
    rule: "sqlite-foreign-keys-on",
    skill: SKILL,
    label: "good",
    fileName: DB,
    why: "the connection enables foreign keys on open",
    code: 'const db = new Database("app.db");\ndb.pragma("foreign_keys = ON");\n',
  },
  {
    rule: "sqlite-busy-timeout",
    skill: SKILL,
    label: "bad",
    fileName: DB,
    why: "the connection has no busy_timeout",
    code: 'const db = new Database("app.db");\ndb.pragma("foreign_keys = ON");\n',
  },
  {
    rule: "sqlite-busy-timeout",
    skill: SKILL,
    label: "good",
    fileName: DB,
    why: "the connection sets a five second busy timeout",
    code: 'const db = new Database("app.db");\ndb.pragma("foreign_keys = ON");\ndb.pragma("busy_timeout = 5000");\n',
  },
  {
    rule: "sqlite-wal-mode",
    skill: SKILL,
    label: "bad",
    fileName: DB,
    why: "the connection explicitly stays on the rollback journal",
    code: 'const db = new Database("app.db");\ndb.pragma("journal_mode = DELETE");\ndb.prepare("INSERT INTO items (name) VALUES (?)");\n',
  },
  {
    rule: "sqlite-wal-mode",
    skill: SKILL,
    label: "good",
    fileName: DB,
    why: "the write-heavy connection selects WAL",
    code: 'const db = new Database("app.db");\ndb.pragma("journal_mode = WAL");\ndb.prepare("INSERT INTO items (name) VALUES (?)");\n',
  },
  {
    rule: "sqlite-version-single-source",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    fileList: [BODY, "skills/rule-data/SKILL.md"],
    why: "the title states a floating 3.x series",
    code: "# rule-data-sqlite - SQLite 3.x Best Practices & Scripts\n",
  },
  {
    rule: "sqlite-version-single-source",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    fileList: [BODY, "skills/rule-data/SKILL.md"],
    why: "the leaf title states one exact version",
    code: "# rule-data-sqlite - SQLite 3.45+ Best Practices & Scripts\n",
  },
  {
    rule: "sqlite-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the migration section delegates generic migration rules without an owner",
    code: "## Backup & Migration\n\nWrite reversible migrations with down scripts.\n",
  },
  {
    rule: "sqlite-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names inherited migration-safety and rule-data-sql",
    code: "## Backup & Migration\n\nReversibility follows the inherited `migration-safety` rule; generic DDL stays with rule-data-sql.\n",
  },
  {
    rule: "sqlite-wal",
    skill: SKILL,
    label: "bad",
    fileName: SETUP,
    why: "raw SQL setup sets journal_mode to DELETE",
    code: "PRAGMA journal_mode = DELETE;\nCREATE TABLE items (id INTEGER PRIMARY KEY);\n",
  },
  {
    rule: "sqlite-wal",
    skill: SKILL,
    label: "good",
    fileName: SETUP,
    why: "raw SQL setup sets journal_mode to WAL",
    code: "PRAGMA journal_mode = WAL;\nCREATE TABLE items (id INTEGER PRIMARY KEY);\n",
  },
];
