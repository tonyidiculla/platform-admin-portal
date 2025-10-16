-- ============================================================================
-- RLS POLICIES FOR SPECIES AND BREEDS TABLES - READ ACCESS FOR ALL
-- Run this in Supabase Dashboard > SQL Editor
-- ============================================================================

-- 1. Grant schema access (if not already granted)
-- ============================================================================
GRANT USAGE ON SCHEMA master_data TO authenticated;
GRANT USAGE ON SCHEMA master_data TO anon;

-- 2. Grant table-level permissions on species table
-- ============================================================================
GRANT SELECT ON master_data.species TO authenticated;
GRANT SELECT ON master_data.species TO anon;

-- 3. Grant table-level permissions on breeds table
-- ============================================================================
GRANT SELECT ON master_data.breeds TO authenticated;
GRANT SELECT ON master_data.breeds TO anon;

-- 4. Enable RLS on species table
-- ============================================================================
ALTER TABLE master_data.species ENABLE ROW LEVEL SECURITY;

-- 5. Enable RLS on breeds table
-- ============================================================================
ALTER TABLE master_data.breeds ENABLE ROW LEVEL SECURITY;

-- 6. Drop existing policies if any (cleanup)
-- ============================================================================
DROP POLICY IF EXISTS "allow_all_authenticated_read_species" ON master_data.species;
DROP POLICY IF EXISTS "allow_all_anon_read_species" ON master_data.species;
DROP POLICY IF EXISTS "allow_all_authenticated_read_breeds" ON master_data.breeds;
DROP POLICY IF EXISTS "allow_all_anon_read_breeds" ON master_data.breeds;

-- 7. Create RLS policy for species - Allow all authenticated users to read
-- ============================================================================
CREATE POLICY "allow_all_authenticated_read_species"
ON master_data.species
FOR SELECT
TO authenticated
USING (true);  -- All authenticated users can read all species

-- 8. Create RLS policy for species - Allow anonymous users to read (optional)
-- ============================================================================
CREATE POLICY "allow_all_anon_read_species"
ON master_data.species
FOR SELECT
TO anon
USING (true);  -- All anonymous users can read all species

-- 9. Create RLS policy for breeds - Allow all authenticated users to read
-- ============================================================================
CREATE POLICY "allow_all_authenticated_read_breeds"
ON master_data.breeds
FOR SELECT
TO authenticated
USING (true);  -- All authenticated users can read all breeds

-- 10. Create RLS policy for breeds - Allow anonymous users to read (optional)
-- ============================================================================
CREATE POLICY "allow_all_anon_read_breeds"
ON master_data.breeds
FOR SELECT
TO anon
USING (true);  -- All anonymous users can read all breeds

-- ============================================================================
-- WRITE POLICIES (INSERT, UPDATE, DELETE)
-- ============================================================================

-- 11. Grant INSERT/UPDATE/DELETE permissions on species table
-- ============================================================================
GRANT INSERT, UPDATE, DELETE ON master_data.species TO authenticated;

-- 12. Grant INSERT/UPDATE/DELETE permissions on breeds table
-- ============================================================================
GRANT INSERT, UPDATE, DELETE ON master_data.breeds TO authenticated;

-- 13. Drop existing write policies if any (cleanup)
-- ============================================================================
DROP POLICY IF EXISTS "allow_authenticated_insert_species" ON master_data.species;
DROP POLICY IF EXISTS "allow_authenticated_update_species" ON master_data.species;
DROP POLICY IF EXISTS "allow_authenticated_delete_species" ON master_data.species;
DROP POLICY IF EXISTS "allow_authenticated_insert_breeds" ON master_data.breeds;
DROP POLICY IF EXISTS "allow_authenticated_update_breeds" ON master_data.breeds;
DROP POLICY IF EXISTS "allow_authenticated_delete_breeds" ON master_data.breeds;

-- 14. Create INSERT policy for species
-- ============================================================================
CREATE POLICY "allow_authenticated_insert_species"
ON master_data.species
FOR INSERT
TO authenticated
WITH CHECK (true);  -- All authenticated users can insert species

-- 15. Create UPDATE policy for species
-- ============================================================================
CREATE POLICY "allow_authenticated_update_species"
ON master_data.species
FOR UPDATE
TO authenticated
USING (true)  -- Can update any species
WITH CHECK (true);  -- New data can be anything

-- 16. Create DELETE policy for species (soft delete recommended)
-- ============================================================================
CREATE POLICY "allow_authenticated_delete_species"
ON master_data.species
FOR DELETE
TO authenticated
USING (true);  -- All authenticated users can delete species

-- 17. Create INSERT policy for breeds
-- ============================================================================
CREATE POLICY "allow_authenticated_insert_breeds"
ON master_data.breeds
FOR INSERT
TO authenticated
WITH CHECK (true);  -- All authenticated users can insert breeds

-- 18. Create UPDATE policy for breeds
-- ============================================================================
CREATE POLICY "allow_authenticated_update_breeds"
ON master_data.breeds
FOR UPDATE
TO authenticated
USING (true)  -- Can update any breed
WITH CHECK (true);  -- New data can be anything

-- 19. Create DELETE policy for breeds (soft delete recommended)
-- ============================================================================
CREATE POLICY "allow_authenticated_delete_breeds"
ON master_data.breeds
FOR DELETE
TO authenticated
USING (true);  -- All authenticated users can delete breeds

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check schema access
SELECT 
  'Schema Access' as check,
  has_schema_privilege('authenticated', 'master_data', 'USAGE') as authenticated_has_usage,
  has_schema_privilege('anon', 'master_data', 'USAGE') as anon_has_usage;

-- Check table grants for species
SELECT 
  'Species Table Grants' as check,
  grantee,
  privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'species'
AND grantee IN ('authenticated', 'anon')
ORDER BY grantee, privilege_type;

-- Check table grants for breeds
SELECT 
  'Breeds Table Grants' as check,
  grantee,
  privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'breeds'
AND grantee IN ('authenticated', 'anon')
ORDER BY grantee, privilege_type;

-- Check RLS status for both tables
SELECT 
  'RLS Status' as check,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'master_data'
AND tablename IN ('species', 'breeds')
ORDER BY tablename;

-- Check RLS policies for species
SELECT 
  'Species Policies' as check,
  policyname,
  CASE cmd 
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
  END as operation
FROM pg_policies
WHERE schemaname = 'master_data'
AND tablename = 'species'
ORDER BY policyname;

-- Check RLS policies for breeds
SELECT 
  'Breeds Policies' as check,
  policyname,
  CASE cmd 
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
  END as operation
FROM pg_policies
WHERE schemaname = 'master_data'
AND tablename = 'breeds'
ORDER BY policyname;

-- ============================================================================
-- EXPECTED RESULTS:
-- ============================================================================
-- 1. Schema Access: Both authenticated and anon should have "true"
-- 2. Species Table Grants: Both should have SELECT
-- 3. Breeds Table Grants: Both should have SELECT
-- 4. RLS Status: Both tables should have rls_enabled = true
-- 5. Species Policies: Should show 2 policies (authenticated and anon SELECT)
-- 6. Breeds Policies: Should show 2 policies (authenticated and anon SELECT)
-- ============================================================================

-- ============================================================================
-- NOTES:
-- ============================================================================
-- This configuration allows:
-- ✅ All authenticated users can read all species (no ownership restriction)
-- ✅ All authenticated users can read all breeds (no ownership restriction)
-- ✅ Anonymous users can also read (useful for public-facing pages)
-- ✅ Master reference data accessible to everyone
--
-- If you want to restrict write access (INSERT, UPDATE, DELETE), you can add
-- additional policies with specific conditions for admin users only.
-- ============================================================================
