/** Labeled pairs for the four rule-data-duckdb guardrails. */

const SKILL = "rule-data-duckdb";
const SQL = "src/repositories/orders.sql";
const CONNECT = "src/db/connect.js";
const BODY = "skills/rule-data-duckdb/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const DATA_DUCKDB_CORPUS = [
  {
    rule: "duckdb-analytical-only",
    skill: SKILL,
    label: "bad",
    fileName: SQL,
    why: "the table uses an auto-increment id and a per-row UPDATE loop",
    code: "CREATE TABLE orders (id INTEGER PRIMARY KEY AUTO_INCREMENT, status VARCHAR);\nUPDATE orders SET status = 'paid' WHERE id = 1;\n",
  },
  {
    rule: "duckdb-analytical-only",
    skill: SKILL,
    label: "good",
    fileName: SQL,
    why: "the query aggregates columns for analytics instead of point writes",
    code: "SELECT region, SUM(revenue) AS revenue FROM sales GROUP BY region;\n",
  },
  {
    rule: "duckdb-pragma-at-connect",
    skill: SKILL,
    label: "bad",
    fileName: CONNECT,
    why: "a configuration pragma runs ad hoc on the shared connection",
    code: 'const db = await DuckDB.create();\ndb.run("SET memory_limit = \'2GB\'");\ndb.run("SELECT count(*) FROM events");\n',
  },
  {
    rule: "duckdb-pragma-at-connect",
    skill: SKILL,
    label: "good",
    fileName: CONNECT,
    why: "the pragma is set in the connection configuration",
    code: 'const db = await DuckDB.create({ config: { memory_limit: "2GB", threads: 4 } });\n',
  },
  {
    rule: "duckdb-version-single-source",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    fileList: [BODY, "skills/rule-data/SKILL.md"],
    why: "the title states a floating 1.x version and the table repeats 1.1",
    code: "# rule-data-duckdb - DuckDB 1.x Best Practices & Scripts\n\n| [rule-data-duckdb](../rule-data-duckdb/SKILL.md) | DuckDB 1.1 |\n",
  },
  {
    rule: "duckdb-version-single-source",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    fileList: [BODY, "skills/rule-data/SKILL.md"],
    why: "the leaf title states one exact version",
    code: "# rule-data-duckdb - DuckDB 1.1 Best Practices & Scripts\n",
  },
  {
    rule: "duckdb-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the section delegates generic SQL and pooling without an owner",
    code: "## Performance Tuning\n\nWrite SQL joins carefully and reuse connection pools.\n",
  },
  {
    rule: "duckdb-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names the SQL leaf and the inherited connection-pool rule",
    code: "## Performance Tuning\n\nGeneric SQL stays with rule-data-sql; pooling follows the inherited `connection-pool` rule owned by rule-data.\n",
  },
];
