-- ============================================================================
-- FIX MASTER_DATA SCHEMA ACCESS FOR AUTHENTICATED USERS
-- Run this in Supabase Dashboard > SQL Editor
-- ============================================================================

-- 1. Grant USAGE on master_data schema to authenticated role
GRANT USAGE ON SCHEMA master_data TO authenticated;
GRANT USAGE ON SCHEMA master_data TO anon;

-- 2. Grant permissions on pets table to authenticated role
GRANT SELECT, INSERT, UPDATE, DELETE ON master_data.pets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON master_data.pets TO anon;

-- 3. Grant permissions on profiles table (needed for RLS policies)
GRANT SELECT ON master_data.profiles TO authenticated;
GRANT SELECT ON master_data.profiles TO anon;

-- 4. Enable RLS on pets table (if not already enabled)
ALTER TABLE master_data.pets ENABLE ROW LEVEL SECURITY;

-- 5. Drop existing policies (if any) and recreate them
DROP POLICY IF EXISTS "authenticated_select_own_pets" ON master_data.pets;
DROP POLICY IF EXISTS "authenticated_insert_own_pets" ON master_data.pets;
DROP POLICY IF EXISTS "authenticated_update_own_pets" ON master_data.pets;
DROP POLICY IF EXISTS "authenticated_delete_own_pets" ON master_data.pets;

-- 6. Create RLS policies for authenticated users
CREATE POLICY "authenticated_select_own_pets"
ON master_data.pets
FOR SELECT
TO authenticated
USING (
  user_platform_id IN (
    SELECT user_platform_id 
    FROM master_data.profiles 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "authenticated_insert_own_pets"
ON master_data.pets
FOR INSERT
TO authenticated
WITH CHECK (
  user_platform_id IN (
    SELECT user_platform_id 
    FROM master_data.profiles 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "authenticated_update_own_pets"
ON master_data.pets
FOR UPDATE
TO authenticated
USING (
  user_platform_id IN (
    SELECT user_platform_id 
    FROM master_data.profiles 
    WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  user_platform_id IN (
    SELECT user_platform_id 
    FROM master_data.profiles 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "authenticated_delete_own_pets"
ON master_data.pets
FOR DELETE
TO authenticated
USING (
  user_platform_id IN (
    SELECT user_platform_id 
    FROM master_data.profiles 
    WHERE user_id = auth.uid()
  )
);

-- 7. Verify the setup

-- Check schema access for authenticated and anon roles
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

-- Check table grants
SELECT 
  'Table Grants' as check_type,
  table_schema,
  grantee,
  privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'pets'
AND grantee IN ('authenticated', 'anon')
ORDER BY grantee, privilege_type;

-- Check RLS policies
SELECT 
  'RLS Policies' as check_type,
  schemaname,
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
-- EXPECTED OUTPUT:
-- You should see:
-- 
-- 1. Schema Access:
--    - authenticated: has_usage = true
--    - anon: has_usage = true
--
-- 2. Table Grants (8 rows total):
--    - authenticated: DELETE, INSERT, SELECT, UPDATE
--    - anon: DELETE, INSERT, SELECT, UPDATE
--
-- 3. RLS Policies (4 rows):
--    - authenticated_delete_own_pets (DELETE)
--    - authenticated_insert_own_pets (INSERT)
--    - authenticated_select_own_pets (SELECT)
--    - authenticated_update_own_pets (UPDATE)
--
-- If you see all of the above, the setup is correct!
-- ============================================================================
