# PostgreSQL PL/pgSQL Functions

```sql
-- Updated_at trigger (universal)
CREATE OR REPLACE FUNCTION trg_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Soft delete function
CREATE OR REPLACE FUNCTION soft_delete(table_name TEXT, row_id BIGINT)
RETURNS VOID AS $$
BEGIN
    EXECUTE format('UPDATE %I SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1', table_name)
    USING row_id;
END;
$$ LANGUAGE plpgsql;

-- Paginated listing with total count
CREATE OR REPLACE FUNCTION list_paginated(
    p_table TEXT, p_where TEXT DEFAULT '1=1',
    p_order TEXT DEFAULT 'id DESC',
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
) RETURNS TABLE(data JSONB, total BIGINT) AS $$
DECLARE
    total_count BIGINT;
BEGIN
    EXECUTE format('SELECT COUNT(*) FROM %I WHERE %s', p_table, p_where) INTO total_count;
    RETURN QUERY EXECUTE format(
        'SELECT jsonb_agg(sub) AS data, %L AS total FROM (SELECT * FROM %I WHERE %s ORDER BY %s LIMIT %s OFFSET %s) sub',
        total_count, p_table, p_where, p_order, p_limit, p_offset
    );
END;
$$ LANGUAGE plpgsql;
```
