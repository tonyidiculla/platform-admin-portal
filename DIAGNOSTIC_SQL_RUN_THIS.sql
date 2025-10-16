-- ============================================================================
-- COMPREHENSIVE PETS TABLE DIAGNOSTIC SQL
-- Run this entire script in Supabase Dashboard > SQL Editor
-- ============================================================================

-- 1. Check if master_data schema is exposed via API
SELECT schema_name 
FROM information_schema.schemata 
WHERE schema_name = 'master_data';

-- 2. Check if pets table exists in master_data schema
SELECT 
  table_schema,
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'master_data'
AND table_name = 'pets';

-- 3. Check table grants for authenticated role
SELECT 
  grantee,
  string_agg(privilege_type, ', ' ORDER BY privilege_type) as privileges
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'pets'
GROUP BY grantee
ORDER BY grantee;

-- 4. Check if RLS is enabled on pets table
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'master_data'
AND tablename = 'pets';

-- 5. List ALL RLS policies on pets table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  CASE cmd
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
    WHEN '*' THEN 'ALL'
  END as operation,
  qual as using_expression,
  with_check as check_expression
FROM pg_policies
WHERE schemaname = 'master_data'
AND tablename = 'pets'
ORDER BY policyname;

-- 6. Check if master_data schema is in the search_path
SHOW search_path;

-- 7. Check current user's role
SELECT current_user, current_role;

-- 8. Verify Tony's profile and linkage
SELECT 
  email,
  user_id,
  user_platform_id,
  privilege_level
FROM master_data.profiles
WHERE email = 'tony@fusionduotech.com';

-- 9. Check pets owned by Tony
SELECT 
  p.id,
  p.pet_platform_id,
  p.name,
  p.user_platform_id,
  prof.email as owner_email
FROM master_data.pets p
LEFT JOIN master_data.profiles prof ON p.user_platform_id = prof.user_platform_id
WHERE prof.email = 'tony@fusionduotech.com';

-- 10. Check if authenticated role can access master_data schema
SELECT 
  nspname as schema_name,
  nspowner,
  has_schema_privilege('authenticated', nspname, 'USAGE') as has_usage_privilege
FROM pg_namespace
WHERE nspname = 'master_data';

-- ============================================================================
-- EXPECTED RESULTS:
-- ============================================================================
-- 1. master_data schema should exist
-- 2. pets table should exist in master_data
-- 3. authenticated role should have SELECT, INSERT, UPDATE, DELETE grants
-- 4. RLS should be enabled (rls_enabled = true)
-- 5. Should have 4 policies (select, insert, update, delete)
-- 6. search_path may or may not include master_data
-- 7. Should show current user (probably 'postgres' or service role)
-- 8. Tony's profile should have user_id filled
-- 9. Should show Giorno with correct ownership
-- 10. authenticated role should have USAGE privilege on master_data schema
-- ============================================================================
