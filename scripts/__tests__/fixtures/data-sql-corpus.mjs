/** Labeled pairs for the six rule-data-sql guardrails. */

const SKILL = "rule-data-sql";
const SQL = "src/repositories/users.sql";
const MIGRATION = "migrations/001_add_users.sql";
const BODY = "skills/rule-data-sql/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const DATA_SQL_CORPUS = [
  {
    rule: "sql-no-select-star",
    skill: SKILL,
    label: "bad",
    fileName: SQL,
    why: "application query selects every column with SELECT *",
    code: "SELECT * FROM users WHERE id = ?;\n",
  },
  {
    rule: "sql-no-select-star",
    skill: SKILL,
    label: "good",
    fileName: SQL,
    why: "application query names the columns it needs",
    code: "SELECT id, email FROM users WHERE id = ?;\n",
  },
  {
    rule: "sql-migration-reversible",
    skill: SKILL,
    label: "bad",
    fileName: MIGRATION,
    why: "the migration has no down path and no locking consideration",
    code: "CREATE TABLE users (id BIGINT PRIMARY KEY);\n",
  },
  {
    rule: "sql-migration-reversible",
    skill: SKILL,
    label: "good",
    fileName: MIGRATION,
    why: "the migration declares a down path and lock handling",
    code: "-- up\nCREATE TABLE users (id BIGINT PRIMARY KEY);\n-- down\nDROP TABLE users;\n-- lock: CREATE INDEX CONCURRENTLY avoids a write lock\n",
  },
  {
    rule: "sql-index-foreign-key",
    skill: SKILL,
    label: "bad",
    fileName: "migrations/002_orders.sql",
    why: "orders.user_id references users without an index behind it",
    code: "CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT REFERENCES users(id));\n",
  },
  {
    rule: "sql-index-foreign-key",
    skill: SKILL,
    label: "good",
    fileName: "migrations/002_orders.sql",
    why: "orders.user_id has an index behind it",
    code: "CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT REFERENCES users(id));\nCREATE INDEX idx_orders_user_id ON orders (user_id);\n",
  },
  {
    rule: "sql-version-single-source",
    skill: SKILL,
    label: "bad",
    fileName: "skills/rule-data-sqlite/SKILL.md",
    fileList: ["skills/rule-data-sqlite/SKILL.md", "skills/rule-data/SKILL.md"],
    why: "the leaf title states a floating 3.x version and the table repeats 3.45+",
    code: "# rule-data-sqlite - SQLite 3.x Best Practices & Scripts\n\n| [rule-data-sqlite](../rule-data-sqlite/SKILL.md) | SQLite 3.45+ |\n",
  },
  {
    rule: "sql-version-single-source",
    skill: SKILL,
    label: "good",
    fileName: "skills/rule-data-sqlite/SKILL.md",
    fileList: ["skills/rule-data-sqlite/SKILL.md", "skills/rule-data/SKILL.md"],
    why: "the leaf states one exact version",
    code: "# rule-data-sqlite - SQLite 3.45+ Best Practices & Scripts\n",
  },
  {
    rule: "sql-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "migration section delegates safety without naming an owner",
    code: "## Migration Patterns\n\nAlways write reversible migrations with down scripts.\n",
  },
  {
    rule: "sql-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "migration section points at the inherited migration-safety rule",
    code: "## Migration Patterns\n\nFollow the `migration-safety` rule (owned by rule-data).\n",
  },
  {
    rule: "sql-no-stale-skill-id",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    fileList: [BODY],
    why: "a skill id names no skill directory",
    code: "Use rule-data-missing for dialects.\n",
  },
  {
    rule: "sql-no-stale-skill-id",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    fileList: [BODY, "skills/rule-data-postgresql/SKILL.md"],
    why: "the skill id names an existing directory",
    code: "Use rule-data-postgresql for PostgreSQL specifics.\n",
  },
];
