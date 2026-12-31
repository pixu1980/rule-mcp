# PostgreSQL Migration Scripts

### Constraint rollout and schema verification

Keep integrity rules in the database and verify the applied schema rather than trusting an ORM relation declaration. For large existing tables, `NOT VALID` can stage foreign-key or check-constraint validation so cleanup and validation can happen separately:

```sql
ALTER TABLE app.orders
  ADD CONSTRAINT fk_orders_org
  FOREIGN KEY (org_id) REFERENCES app.organizations(id)
  NOT VALID;

-- After existing data is repaired:
ALTER TABLE app.orders VALIDATE CONSTRAINT fk_orders_org;

-- PostgreSQL 16+ compatibility note: staged NOT NULL workflows and newer temporal
-- constraint syntax are version- and migration-tool-specific. Verify the target
-- server version before using PostgreSQL 18-only features.
```

Migration tests should apply the migration to an isolated database, assert that expected constraints and indexes exist, try invalid/duplicate/boundary inputs, and exercise the rollback or documented down migration. Use `COMMENT ON COLUMN` for business meaning and allowed values.

```sql
COMMENT ON COLUMN app.orders.status IS
  'Allowed values: pending, paid, shipped, cancelled';

SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'app' AND table_name = 'orders';
```

### Complete Migration Example

```sql
-- 2024-01-15: Add billing support
-- UP
BEGIN;
    ALTER TABLE app.organizations ADD COLUMN billing_email VARCHAR(255);
    ALTER TABLE app.organizations ADD COLUMN billing_plan VARCHAR(32) NOT NULL DEFAULT 'free'
        CHECK (billing_plan IN ('free', 'starter', 'business', 'enterprise'));
    ALTER TABLE app.organizations ADD COLUMN stripe_customer_id VARCHAR(255);
    CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_billing_plan
        ON app.organizations (billing_plan) WHERE deleted_at IS NULL;
COMMIT;

-- DOWN
BEGIN;
    ALTER TABLE app.organizations DROP COLUMN IF EXISTS billing_email;
    ALTER TABLE app.organizations DROP COLUMN IF EXISTS billing_plan;
    ALTER TABLE app.organizations DROP COLUMN IF EXISTS stripe_customer_id;
    DROP INDEX IF EXISTS idx_org_billing_plan;
COMMIT;
```
