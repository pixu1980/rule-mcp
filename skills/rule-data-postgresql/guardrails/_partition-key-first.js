/** Guardrail `postgresql-partition-key-first`: partition by a key chosen before first row. */

import { isSqlFile } from "./_data-postgresql-source.js";

const CREATE = /CREATE\s+TABLE[\s\S]*?;/giu;
const PARTITION = /\bPARTITION\s+BY\s+(?:RANGE|LIST|HASH)\s*\(\s*([^)]+)\)/giu;
const EXISTING = /\bexisting\b|\balready\s+(?:has|holds|live|contains)\b|\bproduction\s+data\b|\blive\s+table\b/giu;

export const postgresqlPartitionKeyFirst = {
  id: "postgresql-partition-key-first",
  label: "Partition key chosen before first row",
  description:
    "A table partitioned after it holds data needs a rebuild, and a partitioned primary key must include the partition key. Choose the partition key at CREATE TABLE time so it leads the primary key.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const detail = [];
    if (/\bALTER\s+TABLE[\s\S]*?\bPARTITION\s+BY\b/iu.test(text)) {
      detail.push("ALTER TABLE ... PARTITION BY cannot partition an existing table; choose the partition key before the first row");
    }
    if (PARTITION.test(text) && EXISTING.test(text)) {
      detail.push("PARTITION BY applied to an existing table with data; partition the table from creation");
    }
    for (const statement of text.matchAll(CREATE)) {
      const partition = new RegExp(PARTITION.source, "iu").exec(statement[0]);
      if (!partition) continue;
      const key = partition[1].split(",")[0].trim().split(/\s+/u)[0];
      const pk = /PRIMARY\s+KEY\s*\(([^)]+)\)/iu.exec(statement[0]);
      const pkCols = pk ? pk[1].split(",").map((part) => part.trim().split(/\s+/u)[0]) : [];
      const inlinePk = /\b([A-Za-z_][\w]*)\s+(?:BIGINT|INT|INTEGER|UUID|TEXT)\b[^,\n]*\bPRIMARY\s+KEY\b/iu.exec(statement[0]);
      if (!pkCols.includes(key) && !(pkCols.length === 0 && inlinePk?.[1] === key)) {
        detail.push(`partition key (${key}) must be part of the primary key chosen at CREATE TABLE time`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Choose the partition key before the first row and include it in the primary key from CREATE TABLE; rebuild existing tables instead of altering PARTITION BY.",
    };
  },
};
