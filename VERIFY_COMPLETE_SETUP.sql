-- Run this to see the COMPLETE verification output
-- ============================================================================

-- 1. Check schema access (CRITICAL)
SELECT 
  'Schema Access' as check_type,
  nspname as schema_name,
  'authenticated' as role_name,
  has_schema_privilege('authenticated', nspname, 'USAGE') as has_usage
FROM pg_namespace
WHERE nspname = 'master_data'

UNION ALL

SELECT 
  'Schema Access' as check_type,
  nspname as schema_name,
  'anon' as role_name,
  has_schema_privilege('anon', nspname, 'USAGE') as has_usage
FROM pg_namespace
WHERE nspname = 'master_data';

-- 2. Check table grants (CRITICAL)
SELECT 
  'Table Grants' as check_type,
  table_name,
  grantee,
  privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name IN ('pets', 'profiles')
AND grantee IN ('authenticated', 'anon')
ORDER BY table_name, grantee, privilege_type;

-- 3. Check if RLS is enabled
SELECT 
  'RLS Status' as check_type,
  tablename,
  rowsecurity as is_enabled
FROM pg_tables
WHERE schemaname = 'master_data'
AND tablename = 'pets';

-- 4. List all policies with operations
SELECT 
  'RLS Policies' as check_type,
  tablename,
  policyname,
  CASE cmd
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
    WHEN '*' THEN 'ALL'
  END as operation,
  roles::regrole[] as applies_to_roles
FROM pg_policies
WHERE schemaname = 'master_data'
AND tablename = 'pets'
ORDER BY policyname;
