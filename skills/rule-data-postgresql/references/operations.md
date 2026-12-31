# PostgreSQL Operations Runbook

## 5. Full-Text Search

```sql
-- Add tsvector column
ALTER TABLE app.articles ADD COLUMN search_vector tsvector;

-- Create trigger for automatic tsvector update
CREATE OR REPLACE FUNCTION trg_articles_search_update()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := to_tsvector('english',
        COALESCE(NEW.title, '') || ' ' ||
        COALESCE(NEW.body, '') || ' ' ||
        COALESCE(NEW.tags::text, '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_articles_search
    BEFORE INSERT OR UPDATE ON app.articles
    FOR EACH ROW EXECUTE FUNCTION trg_articles_search_update();

-- Index for full-text search
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_articles_search
  ON app.articles USING GIN (search_vector);

-- Query
SELECT title, ts_rank(search_vector, query) AS rank
FROM app.articles, plainto_tsquery('english', 'database optimization tips') query
WHERE search_vector @@ query
ORDER BY rank DESC
LIMIT 20;

-- Highlight matches
SELECT title,
  ts_headline('english', body, plainto_tsquery('english', 'optimization'), 'MaxWords=50, MinWords=20')
FROM app.articles
WHERE search_vector @@ plainto_tsquery('english', 'optimization');
```

---

## 6. Connection Management

### PgBouncer Configuration

```ini
[databases]
mydb = host=localhost port=5432 dbname=mydb pool_size=25

[pgbouncer]
listen_addr = 127.0.0.1
listen_port = 6432
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 200
default_pool_size = 25
reserve_pool_size = 10
reserve_pool_timeout = 5
server_idle_timeout = 600
query_timeout = 30
```

### Application Connection String

```
postgresql://localhost:6432/mydb?pool=25&application_name=myapp (credentials from PGPASSFILE/secret manager)
```

### Pool Sizing Formula

```
pool_size = (max_connections * (max_concurrent_requests - 1)) / app_instances
Example: (100 * (10 - 1)) / 3 = 300 connections
```

---

## 7. Performance Tuning

### postgresql.conf (16GB RAM Server)

```ini
# Memory
shared_buffers = 4GB            # 25% of RAM
effective_cache_size = 12GB     # 75% of RAM
work_mem = 32MB                 # Per-operation sort memory
maintenance_work_mem = 1GB      # For VACUUM, CREATE INDEX
wal_buffers = 64MB

# Write-ahead log
wal_level = replica
max_wal_size = 4GB
min_wal_size = 1GB
checkpoint_completion_target = 0.9

# Query planner
random_page_cost = 1.1           # For SSD
effective_io_concurrency = 200   # For SSD
default_statistics_target = 500  # Better query plans

# Connections
max_connections = 100
superuser_reserved_connections = 5

# Autovacuum
autovacuum_max_workers = 4
autovacuum_naptime = 60s
autovacuum_vacuum_scale_factor = 0.01
autovacuum_vacuum_threshold = 1000
```

### Tuning Queries

```sql
-- Current query performance
SELECT query, calls, total_exec_time / 1000 AS total_sec,
       mean_exec_time / 1000 AS avg_ms, rows, shared_blks_hit, shared_blks_read
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 20;

-- Cache hit ratio (should be >99%)
SELECT
  sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) * 100 AS cache_hit_ratio
FROM pg_statio_user_tables;

-- Index hit ratio
SELECT
  sum(idx_blks_hit) / (sum(idx_blks_hit) + sum(idx_blks_read)) * 100 AS idx_hit_ratio
FROM pg_statio_user_indexes;
```

---

## 9. Maintenance Scripts

### Daily Maintenance

```sql
-- Analyze tables with high churn
ANALYZE orders, users, products;

-- Vacuum high-traffic tables
VACUUM (ANALYZE, INDEX_CLEANUP) orders;

-- Check for bloat
SELECT schemaname, tablename, n_dead_tup, n_live_tup,
       round(n_dead_tup * 100.0 / GREATEST(n_live_tup + n_dead_tup, 1), 2) AS dead_pct
FROM pg_stat_user_tables
ORDER BY dead_pct DESC LIMIT 10;
```

### Weekly Maintenance

```sql
-- Reindex bloated indexes
REINDEX TABLE CONCURRENTLY orders;
REINDEX TABLE CONCURRENTLY users;

-- Update extended statistics
ALTER STATISTICS IF EXISTS stts_orders_status SET STATISTICS 1000;

-- Check for missing indexes
SELECT
    schemaname, tablename,
    seq_scan, seq_tup_read,
    idx_scan, idx_tup_fetch,
    seq_scan - COALESCE(idx_scan, 0) AS missing_index_estimate
FROM pg_stat_user_tables
WHERE seq_scan > 1000 AND seq_tup_read > 10000
ORDER BY missing_index_estimate DESC;
```

---

## 12. Security & RLS

### Row-Level Security

```sql
-- Enable RLS on table
ALTER TABLE app.organizations ENABLE ROW LEVEL SECURITY;

-- Create policy: users can only see their own org
CREATE POLICY org_isolation ON app.organizations
    USING (id = current_setting('app.org_id')::BIGINT);

-- Create policy: admins can see all
CREATE POLICY admin_access ON app.organizations
    FOR ALL USING (current_setting('app.role') = 'admin');

-- Create policy: insert allowed for authenticated users only
CREATE POLICY org_insert ON app.organizations
    FOR INSERT WITH CHECK (current_setting('app.user_id')::BIGINT IS NOT NULL);
```

### Encryption at Rest (pgcrypto)

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Encrypt sensitive column
UPDATE app.users SET encrypted_ssn = pgp_sym_encrypt('123-45-6789', current_setting('app.encryption_key'));

-- Decrypt
SELECT pgp_sym_decrypt(encrypted_ssn, current_setting('app.encryption_key')) AS ssn FROM app.users;
```
