# PostgreSQL DDL Scripts

### CREATE TABLE with All PostgreSQL Features

```sql
CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE app.organizations (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    uuid            UUID NOT NULL DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    slug            VARCHAR(255) NOT NULL,
    settings        JSONB NOT NULL DEFAULT '{}',
    metadata        JSONB NOT NULL DEFAULT '{}',
    plan            VARCHAR(32) NOT NULL DEFAULT 'free'
                        CHECK (plan IN ('free', 'pro', 'enterprise')),
    is_active       BOOLEAN NOT NULL DEFAULT true,
    trial_ends_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    -- Constraints
    CONSTRAINT uq_org_slug UNIQUE (slug),
    CONSTRAINT uq_org_uuid UNIQUE (uuid)
);

-- Indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_active ON app.organizations (created_at DESC)
    WHERE deleted_at IS NULL AND is_active = true;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_plan ON app.organizations (plan)
    WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS uq_org_slug_active ON app.organizations (slug)
    WHERE deleted_at IS NULL;

-- PostgreSQL does not automatically index the referencing side of a foreign key.
-- Add the child-side index when joins, parent deletes, or updates need it.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_org_id
    ON app.orders (org_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION trg_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_organizations_updated_at
    BEFORE UPDATE ON app.organizations
    FOR EACH ROW EXECUTE FUNCTION trg_set_updated_at();
```

### ALTER TABLE - PostgreSQL Best Practices

```sql
-- Add column with IF NOT EXISTS (use DO block)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'app' AND table_name = 'organizations' AND column_name = 'billing_email'
    ) THEN
        ALTER TABLE app.organizations ADD COLUMN billing_email VARCHAR(255);
    END IF;
END $$;

-- Set NOT NULL on existing column with data
ALTER TABLE app.organizations ALTER COLUMN billing_email SET NOT NULL;
-- Fail-safe version:
ALTER TABLE app.organizations ALTER COLUMN billing_email SET NOT NULL;
EXCEPTION WHEN OTHERS THEN
    -- Fix nulls first
    UPDATE app.organizations SET billing_email = '' WHERE billing_email IS NULL;
    ALTER TABLE app.organizations ALTER COLUMN billing_email SET NOT NULL;
END;

-- Change column type with validation
ALTER TABLE app.organizations
  ALTER COLUMN settings TYPE JSONB USING settings::JSONB;

-- Add foreign key (safe, no full table lock with NOT VALID)
ALTER TABLE app.orders
  ADD CONSTRAINT fk_orders_org
  FOREIGN KEY (org_id) REFERENCES app.organizations(id)
  NOT VALID;
-- Validate later (short lock)
ALTER TABLE app.orders VALIDATE CONSTRAINT fk_orders_org;
```

### DROP Operations

```sql
-- Safe DROP TABLE
DROP TABLE IF EXISTS app.temp_import CASCADE;

-- Safe DROP COLUMN (check existence)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'app' AND table_name = 'users' AND column_name = 'legacy_field'
    ) THEN
        ALTER TABLE app.users DROP COLUMN legacy_field;
    END IF;
END $$;

-- Safe DROP INDEX
DROP INDEX CONCURRENTLY IF EXISTS idx_old_unused;

-- Archive before drop
CREATE TABLE app.orders_2023_archived AS SELECT * FROM app.orders WHERE created_at < '2024-01-01';
DELETE FROM app.orders WHERE created_at < '2024-01-01';
-- After confirming archive is correct:
-- DROP TABLE app.orders_2023_archived; -- keep for 90 days then drop
```
