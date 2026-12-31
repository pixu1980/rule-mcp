---
name: rule-data-postgresql
description: >-
  Use when working with PostgreSQL 16+. Covers DDL scripts, indexing, performance tuning, replication, partitioning, connection pooling, JSONB, and full-text search.
tags:
  - "postgresql"
  - "postgres"
  - "data"
  - "sql"
  - "relational"
  - "acid"
  - "jsonb"
  - "plpgsql"
  - "performance"
  - "partitioning"
  - "replication"
frameworks: [all]
inherits: [rule-data]
guardrails:
  - postgresql-index-foreign-key
  - postgresql-no-serial
  - postgresql-jsonb-not-relational
  - postgresql-partition-key-first
  - postgresql-owner-named
  - postgresql-no-stale-skill-id
  - index-on-fk
---

# rule-data-postgresql - PostgreSQL 16+ Best Practices & Scripts

## Table of Contents

1. [DDL Scripts](#1-ddl-scripts)
2. [Indexing Strategy (PostgreSQL-Specific)](#2-indexing-strategy-postgresql-specific)
3. [Partitioning](#3-partitioning)
4. [JSONB Patterns](#4-jsonb-patterns)
5. [Full-Text Search](#5-full-text-search)
6. [Connection Management](#6-connection-management)
7. [Performance Tuning](#7-performance-tuning)
8. [Replication & HA](#8-replication--ha)
9. [Maintenance Scripts](#9-maintenance-scripts)
10. [PL/pgSQL Functions](#10-plpgsql-functions)
11. [Migration Scripts](#11-migration-scripts)
12. [Security & RLS](#12-security--rls)

---

## 1. DDL Scripts

PostgreSQL 16+ DDL uses identity columns, `timestamptz`, explicit constraints
and `CREATE INDEX CONCURRENTLY`. Generic DDL, ALTER/DROP patterns, transactions
and column-design theory stay with [rule-data-sql](../rule-data-sql/SKILL.md)
and the inherited `migration-safety` and `transaction-safety` rules; full
PostgreSQL examples (schemas, triggers, ALTER and DROP patterns) live in
[references/ddl.md](references/ddl.md).

---

## 2. Indexing Strategy (PostgreSQL-Specific)

### Foreign-key indexing rule

PostgreSQL indexes the referenced key when needed for the constraint, but it does **not** automatically index the referencing side of a foreign key. Index child columns used in joins, parent deletes, or common filters. Do not create every possible index: confirm the access pattern with `EXPLAIN (ANALYZE, BUFFERS)` and account for write amplification.

```sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_payments_user_id
    ON app.payments (user_id);
```

### Timestamp and identifier choices

Use `timestamptz` for an absolute instant; PostgreSQL stores the instant consistently and renders it in the session time zone. Use `timestamp without time zone` only for a deliberately zone-less civil time such as a recurring local schedule.

For PostgreSQL 16+, `BIGINT GENERATED ALWAYS AS IDENTITY` is a compact sequential default, while UUIDs are useful when identifiers are generated across clients or services. **PostgreSQL 18** adds built-in `uuidv7()`, a time-ordered UUID with better index locality than random UUIDv4, but it exposes creation-time information and is not portable to the PostgreSQL 16+ baseline. Gate it behind a documented server-version requirement.

### Index Types Comparison

| Type                 | Use Case                      | Creation                        |
| -------------------- | ----------------------------- | ------------------------------- |
| **B-tree** (default) | Equality, range, ORDER BY     | `CREATE INDEX ...`              |
| **GiST**             | Full-text, geometry, ranges   | `CREATE INDEX ... USING GIST`   |
| **GIN**              | JSONB, arrays, full-text      | `CREATE INDEX ... USING GIN`    |
| **BRIN**             | Append-only, time-series      | `CREATE INDEX ... USING BRIN`   |
| **Hash**             | Equality only (rarely useful) | `CREATE INDEX ... USING HASH`   |
| **SP-GiST**          | Spatial, network addresses    | `CREATE INDEX ... USING SPGIST` |

### Practical Index Patterns

```sql
-- B-tree: standard
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_date
  ON orders (user_id, created_at DESC);

-- GIN: JSONB query acceleration
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_metadata
  ON orders USING GIN (metadata jsonb_path_ops);

-- GIN: Full-text search
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_articles_search
  ON articles USING GIN (to_tsvector('english', title || ' ' || body));

-- BRIN: Time-series (append-only logs)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_log_created
  ON audit_log USING BRIN (created_at)
  WITH (pages_per_range = 32);

-- Partial + Covering: query-specific
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_pending_list
  ON orders (created_at DESC) INCLUDE (id, total, status)
  WHERE status = 'pending';
```

### Index Maintenance

```sql
-- Find bloated indexes (>30% bloat)
SELECT
    schemaname || '.' || tablename || '.' || indexname AS index_name,
    round(100 * (1 - avg_leaf_density), 2) AS bloat_pct
FROM pg_stat_user_indexes
JOIN (SELECT relid, indexrelid,
    avg_leaf_density = avg(avg_leaf_density) FROM pg_stat_user_indexes) stats USING (indexrelid)
WHERE avg_leaf_density < 0.7
ORDER BY bloat_pct DESC;

-- Reindex concurrently (no lock)
REINDEX INDEX CONCURRENTLY idx_bloated_index;

-- Reindex all indexes on a table
REINDEX TABLE CONCURRENTLY app.organizations;

-- Update statistics
ANALYZE app.organizations;
ANALYZE; -- all tables
```

---

## 3. Partitioning

Choose the partition key at CREATE TABLE time and include it in every unique
or primary key; PostgreSQL cannot add `PARTITION BY` to an existing populated
table without a rebuild (`postgresql-partition-key-first`). Prefer `RANGE` on
time for time-series data, `LIST` for bounded tenant/routing keys and `HASH`
for even spread; create partitions ahead of time and monitor the default
partition.

```sql
CREATE TABLE app.events (
    id          BIGINT GENERATED ALWAYS AS IDENTITY,
    tenant_id   BIGINT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL,
    payload     JSONB NOT NULL DEFAULT '{}',
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE app.events_2026_01 PARTITION OF app.events
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
```

Avoid creating one partition per day without a retention job; drop old
partitions instead of deleting rows in bulk. Full partition-key selection,
hot-partition guidance and maintenance examples are in
[references/operations.md](references/operations.md).

---

## 4. JSONB Patterns

```json
{
  "preferences": { "theme": "dark", "notifications": true },
  "addresses": [
    { "type": "home", "city": "Rome", "country": "IT" },
    { "type": "work", "city": "Milan", "country": "IT" }
  ],
  "tags": ["vip", "early-adopter", "beta"]
}
```

```sql
-- Create with JSONB
CREATE TABLE app.users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    profile JSONB NOT NULL DEFAULT '{}'
);

-- Index JSONB fields
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_profile_preferences
  ON app.users USING GIN (profile jsonb_path_ops);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_profile_theme
  ON app.users ((profile->'preferences'->>'theme'))
  WHERE profile ? 'preferences';

-- Query JSONB
-- Path operator (indexed by GIN)
SELECT * FROM app.users WHERE profile @> '{"preferences": {"theme": "dark"}}';

-- Key existence
SELECT * FROM app.users WHERE profile ? 'addresses';

-- Extract value
SELECT profile->'preferences'->>'theme' AS theme FROM app.users;

-- Update JSONB field
UPDATE app.users
SET profile = jsonb_set(profile, '{preferences,theme}', '"light"')
WHERE id = 42;

-- Partial update (PostgreSQL 16+)
UPDATE app.users
SET profile['preferences']['theme'] = '"light"'
WHERE id = 42;

-- Delete JSONB key
UPDATE app.users
SET profile = profile - 'legacy_field';

-- Aggregate JSONB
SELECT
    id,
    jsonb_agg(profile->>'name' ORDER BY profile->>'created_at') AS ordered_names
FROM app.users GROUP BY id;
```

---

## 5. Full-Text Search

Use `tsvector`/`tsquery` with a stored generated column and a GIN index for
document search; full trigger, ranking and dictionary examples are in
[references/operations.md](references/operations.md).

---

## 6. Connection Management

Connection pooling and pool sizing follow the inherited `connection-pool`
rule; keep PgBouncer in transaction-pooling mode for short web requests,
reserve session mode for prepared statements and advisory locks, and set
`default_transaction_read_only` on replicas. PgBouncer config, connection
string and sizing formula live in
[references/operations.md](references/operations.md).

---

## 7. Performance Tuning

Generic query optimization and indexing theory stay with
[rule-data-sql](../rule-data-sql/SKILL.md); PostgreSQL-specific settings
(`shared_buffers`, `work_mem`, `effective_cache_size`, `autovacuum`), `EXPLAIN
(ANALYZE, BUFFERS)` and tuning examples live in
[references/operations.md](references/operations.md).

---

## 8. Replication & HA

Streaming replication is the baseline; configure a physical replica with
`pg_basebackup`, `primary_conninfo` using a `passfile`, and a replication slot
so the primary keeps WAL until the standby consumes it. Keep `synchronous_commit`
and `synchronous_standby_names` explicit when writes must survive failover;
monitor lag with `pg_stat_replication` (`replay_lag`, `flush_lag`,
`write_lag`) and test failover promotion regularly. Connection pooling and
retry behavior on failover follow the inherited `connection-pool` rule; setup
and failover commands live in [references/operations.md](references/operations.md).

---

## 9. Maintenance Scripts

Routine `VACUUM (ANALYZE)`, `REINDEX CONCURRENTLY`, autovacuum tuning and dump
verification scripts live in
[references/operations.md](references/operations.md); keep maintenance jobs
idempotent and monitored by `rule-devops-observability`.

---

## 10. PL/pgSQL Functions

Keep functions `LANGUAGE plpgsql` with explicit `SET search_path`, stable or
immutable markers where true, and exception blocks that preserve the SQLSTATE;
full function, trigger and procedure examples live in
[references/plpgsql.md](references/plpgsql.md).

---

## 11. Migration Scripts

Generic migration execution, reversible up/down strategy and transaction
boundaries are owned by [rule-data-sql](../rule-data-sql/SKILL.md) and the
inherited `migration-safety` rule. PostgreSQL specifics — `CREATE INDEX
CONCURRENTLY` outside a transaction, `lock_timeout` before DDL, constraint
rollout with `NOT VALID` then `VALIDATE CONSTRAINT`, and applied-schema checks
via `information_schema` — live in
[references/migration.md](references/migration.md).

---

## 12. Security & RLS

Enable row-level security for tenant tables, keep least-privilege roles and
`SECURITY DEFINER` functions with a fixed `search_path`, and encrypt sensitive
columns with `pgcrypto` using keys from a secret manager. Validation belongs to
`rule-data-validation`; injection defense follows the inherited
`parameterized-queries` rule. Full RLS and encryption examples live in
[references/operations.md](references/operations.md).

---

## PostgreSQL 18 features (opt-in)

Do not silently use features newer than the skill baseline. PostgreSQL 18-specific options such as `uuidv7()`, temporal `WITHOUT OVERLAPS`, `PERIOD`, and any newer staged-constraint behavior must be marked in migrations and checked against the deployment version. For portable skills, retain identity keys, explicit foreign keys, `CHECK`, `UNIQUE`, `NOT NULL`, and `timestamptz` as the baseline.

---

## See also

- [rule-data-sql](../rule-data-sql/SKILL.md) - General SQL fundamentals
- [rule-data-mysql](../rule-data-mysql/SKILL.md) - MySQL/MariaDB
- [rule-data-mongodb](../rule-data-mongodb/SKILL.md) - MongoDB document DB
- [rule-backend-node](../rule-backend-node/SKILL.md) - Backend Node.js
- [rule-mcp](../rule/SKILL.md) - Central skill index
