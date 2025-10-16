-- SQL Queries to Check Exposed Schemas in Supabase

-- 1. Check PostgREST configuration for exposed schemas
-- This shows the current db_schemas setting
SELECT current_setting('pgrst.db_schemas', true) AS exposed_schemas;

-- 2. Check if specific schema exists in the database
-- This confirms the schema exists but doesn't mean it's exposed via API
SELECT schema_name 
FROM information_schema.schemata 
WHERE schema_name = 'master_data';

-- 3. List all available schemas in the database
SELECT schema_name 
FROM information_schema.schemata 
ORDER BY schema_name;

-- 4. Check tables in master_data schema (if it exists)
SELECT table_name, table_type
FROM information_schema.tables 
WHERE table_schema = 'master_data'
ORDER BY table_name;

-- 5. Check if master_data.profiles table exists specifically
SELECT 
    table_schema,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'master_data' 
AND table_name = 'profiles';

-- 6. Check PostgREST settings (may require superuser privileges)
-- This shows all PostgREST related settings
SELECT name, setting, context, short_desc 
FROM pg_settings 
WHERE name LIKE '%pgrst%' OR name LIKE '%postgrest%';

-- 7. Alternative: Check if you can access the table directly
-- If this works, the schema is exposed; if not, it's not exposed via API
SELECT COUNT(*) as profile_count 
FROM master_data.profiles;

-- 8. Check current user privileges on master_data schema
SELECT 
    grantee,
    privilege_type,
    is_grantable
FROM information_schema.schema_privileges 
WHERE table_schema = 'master_data';

-- 9. Check table privileges specifically for profiles table
SELECT 
    grantee,
    privilege_type,
    is_grantable
FROM information_schema.table_privileges 
WHERE table_schema = 'master_data' 
AND table_name = 'profiles';

-- 10. Check if PostgREST role has access to master_data
-- Replace 'postgres' with your actual PostgREST role if different
SELECT 
    r.rolname as role_name,
    r.rolsuper as is_superuser,
    r.rolinherit as inherits_privileges,
    r.rolcreaterole as can_create_roles,
    r.rolcreatedb as can_create_databases
FROM pg_roles r 
WHERE r.rolname IN ('postgres', 'authenticator', 'anon', 'authenticated');