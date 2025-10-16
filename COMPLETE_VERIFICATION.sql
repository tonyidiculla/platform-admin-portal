-- COMPLETE VERIFICATION - Run this and share ALL results
-- ============================================================================

-- SECTION 1: Schema Access (MOST CRITICAL)
-- ============================================================================
SELECT 
  '1. Schema Access' as section,
  'master_data' as schema_name,
  'authenticated' as role_name,
  has_schema_privilege('authenticated', 'master_data', 'USAGE') as has_usage_privilege
UNION ALL
SELECT 
  '1. Schema Access',
  'master_data',
  'anon',
  has_schema_privilege('anon', 'master_data', 'USAGE');

-- SECTION 2: Table Grants on Pets (MOST CRITICAL)
-- ============================================================================
SELECT 
  '2. Table Grants' as section,
  table_name,
  grantee,
  privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'pets'
AND grantee IN ('authenticated', 'anon')
ORDER BY table_name, grantee, privilege_type;

-- SECTION 3: Table Grants on Profiles (needed for RLS)
-- ============================================================================
SELECT 
  '3. Profiles Grants' as section,
  table_name,
  grantee,
  privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'profiles'
AND grantee IN ('authenticated', 'anon')
ORDER BY grantee, privilege_type;

-- SECTION 4: RLS Status
-- ============================================================================
SELECT 
  '4. RLS Status' as section,
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'master_data'
AND tablename = 'pets';

-- SECTION 5: RLS Policies
-- ============================================================================
SELECT 
  '5. RLS Policies' as section,
  pn.nspname as schemaname,
  pc.relname as tablename,
  pol.polname as policyname,
  pol.polcmd::text as command_code,
  pol.polpermissive as is_permissive,
  pol.polroles::regrole[]::text as applies_to_roles
FROM pg_policy pol
JOIN pg_class pc ON pol.polrelid = pc.oid
JOIN pg_namespace pn ON pc.relnamespace = pn.oid
WHERE pn.nspname = 'master_data'
AND pc.relname = 'pets'
ORDER BY pol.polname;

-- ============================================================================
-- EXPECTED RESULTS:
-- ============================================================================
-- SECTION 1: Both authenticated and anon should have "true"
-- SECTION 2: Both authenticated and anon should have DELETE, INSERT, SELECT, UPDATE (8 rows total)
-- SECTION 3: Both authenticated and anon should have at least SELECT (2 rows minimum)
-- SECTION 4: rls_enabled should be "true"
-- SECTION 5: Should show 4 policies (delete, insert, select, update)
-- ============================================================================
