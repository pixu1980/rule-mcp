---
name: rule-data-mysql
description: >-
  Use when working with MySQL 8+. Covers InnoDB DDL, tuning, indexing, replication, query optimization, and production maintenance.
tags:
  - "mysql"
  - "data"
  - "sql"
  - "relational"
  - "innodb"
  - "performance"
  - "replication"
  - "backup"
frameworks: [all]
inherits: [rule-data]
guardrails:
  - mysql-innodb-only
  - mysql-utf8mb4
  - mysql-index-foreign-key
  - mysql-owner-named
  - mysql-no-stale-skill-id
---

# rule-data-mysql - MySQL 8+ Best Practices & Scripts

Generic DDL, transactions and SQL fundamentals are owned by
[rule-data-sql](../rule-data-sql/SKILL.md); this leaf keeps MySQL/InnoDB
specifics and links the inherited area rules.

## Table of Contents

1. [DDL Scripts](#1-ddl-scripts)
2. [InnoDB Tuning](#2-innodb-tuning)
3. [Indexing Strategy](#3-indexing-strategy)
4. [Query Optimization](#4-query-optimization)
5. [Replication](#5-replication)
6. [Backup & Recovery](#6-backup--recovery)
7. [Performance Monitoring](#7-performance-monitoring)
8. [Maintenance Scripts](#8-maintenance-scripts)
9. [Migration Scripts](#9-migration-scripts)
10. [Security](#10-security)

---

## 1. DDL Scripts

### CREATE TABLE (InnoDB, utf8mb4)

```sql
CREATE TABLE IF NOT EXISTS organizations (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    uuid            CHAR(36) NOT NULL,
    name            VARCHAR(255) NOT NULL,
    slug            VARCHAR(255) NOT NULL,
    settings        JSON NOT NULL DEFAULT ('{}'),
    plan            ENUM('free', 'pro', 'enterprise') NOT NULL DEFAULT 'free',
    is_active       TINYINT(1) NOT NULL DEFAULT 1,
    trial_ends_at   DATETIME NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      DATETIME NULL,
    CONSTRAINT uq_org_slug UNIQUE (slug),
    CONSTRAINT uq_org_uuid UNIQUE (uuid),
    INDEX idx_org_active (created_at DESC),
    INDEX idx_org_plan (plan),
    FULLTEXT INDEX ft_org_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Relational integrity and foreign-key indexes

Keep the database as the final integrity boundary: `NOT NULL`, `CHECK`,
`UNIQUE` and `FOREIGN KEY` constraints belong in migrations, not only in the
ORM. InnoDB automatically indexes foreign-key columns, but keep an explicit,
named index when the access pattern or composite ordering requires one and
verify it with `SHOW INDEX` (`mysql-index-foreign-key`).

```sql
CREATE TABLE payments (
    id       BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id  BIGINT UNSIGNED NOT NULL,
    amount   DECIMAL(12, 2) NOT NULL,
    email    VARCHAR(255) NOT NULL,
    KEY idx_payments_user (user_id),
    CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT ck_payments_amount CHECK (amount > 0),
    CONSTRAINT uq_payments_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

`CHECK` is enforced from MySQL 8.0.16; use UTF-8 `utf8mb4` everywhere
(`mysql-utf8mb4`) and explicit UTC `DATETIME` conventions when values are
instants. `ALTER TABLE` and `DROP` patterns, online DDL and lock-timeout
guidance live with [rule-data-sql](../rule-data-sql/SKILL.md) and inherited
`migration-safety`; use `ALGORITHM=INPLACE, LOCK=NONE` when the operation
supports it, and set `lock_wait_timeout` on heavy alterations.

```sql
SET SESSION lock_wait_timeout = 5;
ALTER TABLE organizations
    ADD COLUMN billing_email VARCHAR(255) NULL AFTER plan,
    ADD INDEX idx_org_billing_email (billing_email),
    ALGORITHM=INPLACE, LOCK=NONE;
```

## 2. InnoDB Tuning

### my.cnf (16GB RAM Server)

```ini
[mysqld]
# InnoDB
innodb_buffer_pool_size = 10G          # 60-70% of RAM
innodb_buffer_pool_instances = 8       # 1GB per instance
innodb_log_file_size = 2G
innodb_flush_log_at_trx_commit = 2     # 1=ACID, 2=faster (1s data loss)
innodb_flush_method = O_DIRECT
innodb_file_per_table = 1
innodb_autoinc_lock_mode = 2

# Connection
max_connections = 200
thread_cache_size = 50

# Query cache (deprecated in 8.0, use ProxySQL instead)
# query_cache_type = 0

# Temp tables
tmp_table_size = 128M
max_heap_table_size = 128M

# Logging
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 1
log_queries_not_using_indexes = 1

# Binary log
server_id = 1
log_bin = /var/log/mysql/binlog
binlog_format = ROW
expire_logs_days = 7
max_binlog_size = 1G
```

Values such as `innodb_buffer_pool_size`, `innodb_buffer_pool_instances`,
`max_connections`, `tmp_table_size` and `max_heap_table_size` depend on the
server RAM, CPU count and workload; `innodb_flush_log_at_trx_commit=1` is the
durability policy choice (2 trades up to one second of commits for speed),
while `innodb_file_per_table`, `binlog_format=ROW`, slow-query logging and
`utf8mb4` are policy.

Buffer-pool hit ratio should stay above 99%; query
`performance_schema.global_status` (`Innodb_buffer_pool_reads` vs
`Innodb_buffer_pool_read_requests`) and `SHOW ENGINE INNODB STATUS`, and warm
the pool after restarts by touching the hot tables.

## 3. Indexing Strategy

MySQL 8 supports descending indexes, functional indexes on expressions,
invisible indexes and multi-valued indexes for JSON arrays:

```sql
CREATE INDEX idx_orders_created_desc ON orders (created_at DESC);
CREATE INDEX idx_users_lower_email ON users ((LOWER(email)));
CREATE INDEX idx_tags_multi ON articles ((CAST(tags AS UNSIGNED ARRAY)));
```

Choose composite index key order from the query: equality columns first, then
sort, then range — generic index theory, prefix rules and optimizer guidance
are owned by [rule-data-sql](../rule-data-sql/SKILL.md). Use `EXPLAIN` and
`SHOW INDEX FROM table` before and after adding indexes; drop unused indexes
and avoid duplicate leading keys.

```sql
EXPLAIN ANALYZE
SELECT id, status FROM orders WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;
SHOW INDEX FROM orders;
```

## 4. Query Optimization

Generic query optimization, index theory and transaction management stay with
[rule-data-sql](../rule-data-sql/SKILL.md); prepared-statement and injection
safety follow the inherited `parameterized-queries` rule, and connection-pool
sizing follows `connection-pool`. MySQL-specific checks:

- Run `EXPLAIN ANALYZE` (MySQL 8.0.18+) or `EXPLAIN FORMAT=JSON` and verify the
  plan uses an index (`type` not `ALL`, no full scan on large tables).
- Keep `SELECT` column lists narrow, avoid `SELECT *` on large blobs, and use
  covering indexes for hot reads.
- Prefer keyset (`WHERE id > ? ORDER BY id LIMIT ?`) pagination over large
  `OFFSET` values; avoid functions on indexed columns in predicates.
- Batch writes in transactions sized to the workload; keep transactions short
  and retry deadlocks with backoff.
- Check slow-query log and `performance_schema.events_statements_summary_by_digest`
  for the next target rather than optimizing by intuition.

## 5. Replication

Use GTID-based replication (`gtid_mode=ON`, `enforce_gtid_consistency=ON`,
`log_replica_updates=ON` on replicas) with `binlog_format=ROW`; asynchronous
replication is the baseline, semi-sync (`rpl_semi_sync_source_enabled=1`,
`rpl_semi_sync_replica_enabled=1`) trades latency for durability, and group
replication is for multi-primary HA. Keep `server_id` unique and promote with
`ORCHESTRATOR`/managed failover only after verifying `SHOW REPLICA STATUS`
(`Seconds_Behind_Source`, `Replica_SQL_Running`). Connection pooling and
retry behavior on failover follow the inherited `connection-pool` rule.

```sql
-- Source my.cnf
server_id = 1
log_bin = mysql-bin
gtid_mode = ON
enforce_gtid_consistency = ON
binlog_format = ROW
```

On a replica, point `CHANGE REPLICATION SOURCE TO SOURCE_HOST=...,
SOURCE_AUTO_POSITION=1` at the source and start the replica thread; monitor lag
before sending read traffic.

## 6. Backup & Recovery

Use `mysqldump --single-transaction --routines --triggers` for logical backups
of consistent InnoDB snapshots and XtraBackup or managed snapshots for
physical backups; stream to compressed storage, verify restores in an isolated
instance, and retain binary logs for point-in-time recovery (`mysqlbinlog`
replay to a target timestamp). Automate a restore drill, not just backup
success.

```bash
mysqldump --single-transaction --routines --triggers --events \
  --all-databases | gzip > backup_$(date +%Y%m%d%H%M).sql.gz
mysqlbinlog --start-datetime="2024-01-15 10:00:00" mysql-bin.000123 \
  | mysql -u root -p myapp
```

## 7. Performance Monitoring

Watch `performance_schema` digest tables, `SHOW GLOBAL STATUS` counters
(`Threads_connected`, `Innodb_row_lock_waits`, `Slow_queries`), replication lag
and `information_schema` table sizes. Alert on slow-query growth, connection
saturation, buffer-pool hit ratio drops and replication lag; export metrics to
the observability pipeline owned by `rule-devops-observability`.

## 8. Maintenance Scripts

Schedule `ANALYZE TABLE` for stale statistics, `OPTIMIZE TABLE` only when
fragmentation is measured, and `CHECK TABLE`/`REPAIR` for suspected corruption
with backups ready. Rotate slow and error logs, purge binary logs with
`PURGE BINARY LOGS BEFORE ...`, and keep event-scheduler jobs in version
control; do not run `OPTIMIZE TABLE` as a blind nightly job on large tables.

## 9. Migration Scripts

Generic migration execution, DDL template patterns, rollback testing and
zero-downtime strategy are owned by [rule-data-sql](../rule-data-sql/SKILL.md)
and the inherited `migration-safety` rule. This leaf keeps MySQL specifics:
apply forward and DOWN migrations in an isolated database, verify constraints
and index usage with `information_schema.TABLE_CONSTRAINTS` and `SHOW INDEX`,
test invalid and duplicate inputs, and use column comments for business
meaning. Prefer child/junction tables for independently queryable facts; avoid
comma-separated values, repeating column groups and generic EAV tables, and
use JSON only for intentionally flexible attributes.

## 10. Security

Create least-privilege users with generated passwords from a secret manager,
require TLS for remote accounts, restrict the migration account to schema
privileges and enable auditing where available. Parameterized statements are
covered by the inherited `parameterized-queries` rule; validation belongs to
`rule-data-validation`. Keep backups encrypted and test credential rotation.

```sql
CREATE USER 'app'@'%' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE ON myapp.* TO 'app'@'%';
ALTER USER 'app'@'%' REQUIRE SSL;
```

## See also

- [rule-data-sql](../rule-data-sql/SKILL.md) - SQL fundamentals and generic DDL
- [rule-data-postgresql](../rule-data-postgresql/SKILL.md) - PostgreSQL
- [rule-devops-observability](../rule-devops-observability/SKILL.md) - Monitoring
- [rule-mcp](../rule/SKILL.md) - Central skill index
