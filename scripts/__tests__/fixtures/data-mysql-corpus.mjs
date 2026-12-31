/** Labeled pairs for the five rule-data-mysql guardrails. */

const SKILL = "rule-data-mysql";
const SQL = "migrations/001_orders.sql";
const BODY = "skills/rule-data-mysql/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const DATA_MYSQL_CORPUS = [
  {
    rule: "mysql-innodb-only",
    skill: SKILL,
    label: "bad",
    fileName: SQL,
    why: "the table uses the MyISAM storage engine",
    code: "CREATE TABLE orders (id BIGINT PRIMARY KEY) ENGINE=MyISAM;\n",
  },
  {
    rule: "mysql-innodb-only",
    skill: SKILL,
    label: "good",
    fileName: SQL,
    why: "the table uses InnoDB",
    code: "CREATE TABLE orders (id BIGINT PRIMARY KEY) ENGINE=InnoDB;\n",
  },
  {
    rule: "mysql-utf8mb4",
    skill: SKILL,
    label: "bad",
    fileName: SQL,
    why: "the table uses the deprecated utf8 charset",
    code: "CREATE TABLE users (name VARCHAR(255)) DEFAULT CHARSET=utf8;\n",
  },
  {
    rule: "mysql-utf8mb4",
    skill: SKILL,
    label: "good",
    fileName: SQL,
    why: "the table declares utf8mb4 explicitly",
    code: "CREATE TABLE users (name VARCHAR(255)) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n",
  },
  {
    rule: "mysql-index-foreign-key",
    skill: SKILL,
    label: "bad",
    fileName: "migrations/002_orders.sql",
    why: "the foreign key has no index in the same migration",
    code: "CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT, CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)) ENGINE=InnoDB;\n",
  },
  {
    rule: "mysql-index-foreign-key",
    skill: SKILL,
    label: "good",
    fileName: "migrations/002_orders.sql",
    why: "an explicit index backs the foreign key",
    code: "CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT, KEY idx_orders_user (user_id), CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)) ENGINE=InnoDB;\n",
  },
  {
    rule: "mysql-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the migration section delegates generic migration rules without an owner",
    code: "## Migration Scripts\n\nWrite reversible migrations with rollback scripts.\n",
  },
  {
    rule: "mysql-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section points at inherited migration-safety and rule-data-sql",
    code: "## Migration Scripts\n\nReversibility follows the inherited `migration-safety` rule; generic DDL stays with rule-data-sql.\n",
  },
  {
    rule: "mysql-no-stale-skill-id",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    fileList: [BODY],
    why: "a skill id names no skill directory",
    code: "Use rule-data-missing for MySQL migrations.\n",
  },
  {
    rule: "mysql-no-stale-skill-id",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    fileList: [BODY, "skills/rule-data-duckdb/SKILL.md"],
    why: "the skill id names an existing directory",
    code: "Use rule-data-duckdb for analytics.\n",
  },
];
