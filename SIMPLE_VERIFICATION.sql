-- SIMPLIFIED COMPLETE VERIFICATION
-- Run this and share ALL output
-- ============================================================================

-- 1. Check if authenticated has schema access
SELECT 
  '1. SCHEMA ACCESS' as check,
  has_schema_privilege('authenticated', 'master_data', 'USAGE') as authenticated_has_usage,
  has_schema_privilege('anon', 'master_data', 'USAGE') as anon_has_usage;

-- 2. Check table grants for authenticated and anon
SELECT 
  '2. TABLE GRANTS' as check,
  grantee,
  string_agg(privilege_type, ', ' ORDER BY privilege_type) as privileges
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'pets'
AND grantee IN ('authenticated', 'anon')
GROUP BY grantee;

-- 3. Check if RLS is enabled
SELECT 
  '3. RLS STATUS' as check,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'master_data'
AND tablename = 'pets';

-- 4. Count policies
SELECT 
  '4. POLICY COUNT' as check,
  count(*) as total_policies,
  count(*) FILTER (WHERE cmd = 'r') as select_policies,
  count(*) FILTER (WHERE cmd = 'a') as insert_policies,
  count(*) FILTER (WHERE cmd = 'w') as update_policies,
  count(*) FILTER (WHERE cmd = 'd') as delete_policies
FROM pg_policies
WHERE schemaname = 'master_data'
AND tablename = 'pets';

-- 5. List policy names
SELECT 
  '5. POLICIES' as check,
  policyname,
  CASE cmd 
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
  END as operation
FROM pg_policies
WHERE schemaname = 'master_data'
AND tablename = 'pets'
ORDER BY policyname;

-- ============================================================================
-- EXPECTED:
-- 1. Both should be TRUE
-- 2. Both authenticated and anon should have: DELETE, INSERT, SELECT, UPDATE
-- 3. rls_enabled should be TRUE
-- 4. Should show 4 total policies (1 each for select, insert, update, delete)
-- 5. Should list all 4 policy names
-- ============================================================================
