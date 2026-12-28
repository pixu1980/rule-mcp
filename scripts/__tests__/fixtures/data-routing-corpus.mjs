/** Routing prompts added by the rule-data router plan: one per database leaf, none names a skill. */

/** @type {Array<{ prompt: string, expect: string, area: string, note?: string }>} */
export const DATA_ROUTING_CORPUS = [
  {
    prompt: "sql join fundamentals and query patterns",
    expect: "data-sql",
    area: "data",
    note: "routes to the SQL leaf without naming the skill",
  },
  {
    prompt: "postgresql jsonb index and complex joins",
    expect: "data-postgresql",
    area: "data",
    note: "routes to the PostgreSQL leaf without naming the skill",
  },
  {
    prompt: "mysql innodb high read throughput",
    expect: "data-mysql",
    area: "data",
    note: "routes to the MySQL leaf without naming the skill",
  },
  {
    prompt: "mongodb document schema aggregation pipeline",
    expect: "data-mongodb",
    area: "data",
    note: "routes to the MongoDB leaf without naming the skill",
  },
  {
    prompt: "sqlite embedded single file database wal",
    expect: "data-sqlite",
    area: "data",
    note: "routes to the SQLite leaf without naming the skill",
  },
  {
    prompt: "duckdb parquet csv embedded analytics",
    expect: "data-duckdb",
    area: "data",
    note: "routes to the DuckDB leaf without naming the skill",
  },
  {
    prompt: "indexeddb browser persistence offline storage",
    expect: "data-indexed-db",
    area: "data",
    note: "routes to the IndexedDB leaf without naming the skill",
  },
  {
    prompt: "email phone vat iban validation schema",
    expect: "data-validation",
    area: "data",
    note: "routes to the validation leaf without naming the skill",
  },
];
