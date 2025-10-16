# SQL Syntax to Move EMR Tables to master_data

## If Tables Already Exist in Another Schema

### Option 1: Move Tables (Recommended)

This moves the tables with all data, indexes, and constraints intact.

```sql
-- Create master_data schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS master_data;

-- Move each EMR table from public/global to master_data
ALTER TABLE public.emr_master SET SCHEMA master_data;
ALTER TABLE public.emr_notes SET SCHEMA master_data;
ALTER TABLE public.emr_vitals SET SCHEMA master_data;
ALTER TABLE public.emr_examination SET SCHEMA master_data;
ALTER TABLE public.emr_laboratory SET SCHEMA master_data;
ALTER TABLE public.emr_imaging SET SCHEMA master_data;
ALTER TABLE public.emr_pathology SET SCHEMA master_data;
ALTER TABLE public.emr_prescriptions SET SCHEMA master_data;
ALTER TABLE public.emr_alerts SET SCHEMA master_data;
ALTER TABLE public.emr_audit_logs SET SCHEMA master_data;

-- If you have additional EMR tables (pet_emr_activations, etc.)
ALTER TABLE public.pet_emr_activations SET SCHEMA master_data;
ALTER TABLE public.emr_documents SET SCHEMA master_data;

-- Move any associated functions
ALTER FUNCTION public.update_emr_timestamp() SET SCHEMA master_data;

-- Move any associated sequences
ALTER SEQUENCE IF EXISTS public.emr_master_id_seq SET SCHEMA master_data;
-- Repeat for other sequences if they exist

-- Update RLS policies if needed (they move with the table)
-- Update grants if needed
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA master_data TO authenticated;
GRANT USAGE ON SCHEMA master_data TO authenticated;
```

### Option 2: If Tables Are in global Schema

```sql
-- Replace 'public' with 'global' in the commands above
ALTER TABLE global.emr_master SET SCHEMA master_data;
ALTER TABLE global.emr_notes SET SCHEMA master_data;
ALTER TABLE global.emr_vitals SET SCHEMA master_data;
ALTER TABLE global.emr_examination SET SCHEMA master_data;
ALTER TABLE global.emr_laboratory SET SCHEMA master_data;
ALTER TABLE global.emr_imaging SET SCHEMA master_data;
ALTER TABLE global.emr_pathology SET SCHEMA master_data;
ALTER TABLE global.emr_prescriptions SET SCHEMA master_data;
ALTER TABLE global.emr_alerts SET SCHEMA master_data;
ALTER TABLE global.emr_audit_logs SET SCHEMA master_data;
ALTER TABLE global.pet_emr_activations SET SCHEMA master_data;
ALTER TABLE global.emr_documents SET SCHEMA master_data;
```

## Complete Script for All 12 Tables

```sql
-- =====================================================================
-- MOVE ALL EMR TABLES TO master_data SCHEMA
-- =====================================================================

-- Step 1: Create master_data schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS master_data;

-- Step 2: Identify current schema (replace 'public' with actual schema)
-- Check where tables currently exist:
SELECT table_schema, table_name 
FROM information_schema.tables 
WHERE table_name LIKE 'emr%' OR table_name LIKE '%emr%'
ORDER BY table_schema, table_name;

-- Step 3: Move all EMR tables (adjust source schema as needed)
DO $$
DECLARE
    source_schema TEXT := 'public';  -- Change to 'global' if tables are there
    target_schema TEXT := 'master_data';
    table_names TEXT[] := ARRAY[
        'emr_master',
        'emr_notes',
        'emr_vitals',
        'emr_examination',
        'emr_laboratory',
        'emr_imaging',
        'emr_pathology',
        'emr_prescriptions',
        'emr_alerts',
        'emr_audit_logs',
        'pet_emr_activations',
        'emr_documents'
    ];
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY table_names
    LOOP
        -- Check if table exists in source schema
        IF EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = source_schema 
            AND tables.table_name = table_name
        ) THEN
            EXECUTE format('ALTER TABLE %I.%I SET SCHEMA %I', 
                         source_schema, table_name, target_schema);
            RAISE NOTICE 'Moved table %.% to %.%', 
                       source_schema, table_name, target_schema, table_name;
        ELSE
            RAISE NOTICE 'Table %.% does not exist, skipping', 
                       source_schema, table_name;
        END IF;
    END LOOP;
END $$;

-- Step 4: Move associated functions (if any)
DO $$
DECLARE
    source_schema TEXT := 'public';
    target_schema TEXT := 'master_data';
BEGIN
    -- Move update_updated_at_column function if it exists
    IF EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = source_schema 
        AND p.proname = 'update_updated_at_column'
    ) THEN
        EXECUTE format('ALTER FUNCTION %I.update_updated_at_column() SET SCHEMA %I', 
                     source_schema, target_schema);
        RAISE NOTICE 'Moved function update_updated_at_column';
    END IF;
END $$;

-- Step 5: Update grants
GRANT USAGE ON SCHEMA master_data TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA master_data TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA master_data TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA master_data TO authenticated;

-- Step 6: Verify all tables moved
SELECT 
    table_schema,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'master_data' 
  AND (table_name LIKE 'emr%' OR table_name LIKE '%emr%')
ORDER BY table_name;

-- Step 7: Update application search_path if needed
-- ALTER DATABASE your_database_name SET search_path TO master_data, public;
```

## Quick One-Liner for Each Table

```sql
-- For tables in public schema
ALTER TABLE public.emr_master SET SCHEMA master_data;
ALTER TABLE public.emr_notes SET SCHEMA master_data;
ALTER TABLE public.emr_vitals SET SCHEMA master_data;
ALTER TABLE public.emr_examination SET SCHEMA master_data;
ALTER TABLE public.emr_laboratory SET SCHEMA master_data;
ALTER TABLE public.emr_imaging SET SCHEMA master_data;
ALTER TABLE public.emr_pathology SET SCHEMA master_data;
ALTER TABLE public.emr_prescriptions SET SCHEMA master_data;
ALTER TABLE public.emr_alerts SET SCHEMA master_data;
ALTER TABLE public.emr_audit_logs SET SCHEMA master_data;
ALTER TABLE public.pet_emr_activations SET SCHEMA master_data;
ALTER TABLE public.emr_documents SET SCHEMA master_data;
```

## Rollback (Move Back to Original Schema)

```sql
-- If you need to rollback
ALTER TABLE master_data.emr_master SET SCHEMA public;
ALTER TABLE master_data.emr_notes SET SCHEMA public;
ALTER TABLE master_data.emr_vitals SET SCHEMA public;
ALTER TABLE master_data.emr_examination SET SCHEMA public;
ALTER TABLE master_data.emr_laboratory SET SCHEMA public;
ALTER TABLE master_data.emr_imaging SET SCHEMA public;
ALTER TABLE master_data.emr_pathology SET SCHEMA public;
ALTER TABLE master_data.emr_prescriptions SET SCHEMA public;
ALTER TABLE master_data.emr_alerts SET SCHEMA public;
ALTER TABLE master_data.emr_audit_logs SET SCHEMA public;
ALTER TABLE master_data.pet_emr_activations SET SCHEMA public;
ALTER TABLE master_data.emr_documents SET SCHEMA public;
```

## Update Application Code

After moving tables, update your application code:

### Supabase Client Queries
```typescript
// Before (default public schema)
const { data } = await supabase.from('emr_master').select('*')

// After (specify master_data schema)
const { data } = await supabase
  .schema('master_data')
  .from('emr_master')
  .select('*')
```

### Update All Queries
```typescript
// Find and replace in your codebase
.from('emr_master')     → .schema('master_data').from('emr_master')
.from('emr_notes')      → .schema('master_data').from('emr_notes')
.from('emr_vitals')     → .schema('master_data').from('emr_vitals')
// ... etc for all EMR tables
```

## Verification Queries

### Check Current Location of EMR Tables
```sql
SELECT 
    schemaname,
    tablename,
    tableowner,
    rowsecurity as "RLS Enabled"
FROM pg_tables 
WHERE tablename LIKE 'emr%' OR tablename LIKE '%emr%'
ORDER BY schemaname, tablename;
```

### Count Records in Each Table
```sql
SELECT 
    schemaname,
    tablename,
    n_live_tup as "Row Count"
FROM pg_stat_user_tables 
WHERE schemaname = 'master_data' 
  AND (tablename LIKE 'emr%' OR tablename LIKE '%emr%')
ORDER BY tablename;
```

### Check Foreign Key Relationships
```sql
SELECT
    tc.table_schema, 
    tc.table_name, 
    kcu.column_name,
    ccu.table_schema AS foreign_table_schema,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_schema = 'master_data'
  AND (tc.table_name LIKE 'emr%' OR tc.table_name LIKE '%emr%')
ORDER BY tc.table_name;
```

## Important Notes

1. **ALTER TABLE SET SCHEMA**:
   - Moves the table with all data intact
   - Preserves all indexes
   - Preserves all constraints (FK, PK, CHECK, etc.)
   - Preserves all triggers
   - Updates dependent objects automatically
   - Very fast operation (just metadata update)

2. **RLS Policies**:
   - Move with the table automatically
   - May need to update if they reference the schema explicitly

3. **Foreign Keys**:
   - Automatically updated to reference new schema
   - No manual updates needed

4. **Sequences**:
   - Usually move automatically
   - Check and move manually if needed

5. **Functions/Triggers**:
   - May need to be moved separately
   - Update any schema-qualified references

6. **Grants/Permissions**:
   - Need to be re-applied on the new schema
   - Use GRANT commands after moving

## Pre-Migration Checklist

- [ ] Backup database
- [ ] Identify current schema of EMR tables
- [ ] Check for dependent objects (views, functions)
- [ ] Review RLS policies
- [ ] Plan application code updates
- [ ] Test in non-production environment first

## Post-Migration Checklist

- [ ] Verify all tables moved successfully
- [ ] Check foreign key relationships intact
- [ ] Verify RLS policies still work
- [ ] Update application code
- [ ] Test CRUD operations
- [ ] Monitor for errors
- [ ] Update documentation

---

**Last Updated**: October 11, 2025
**Status**: Ready to use
