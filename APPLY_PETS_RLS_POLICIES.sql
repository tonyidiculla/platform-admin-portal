-- ========================================
-- APPLY RLS POLICIES FOR PETS TABLE
-- ========================================
-- Run this in Supabase SQL Editor
-- ========================================

-- Step 1: Drop ALL existing policies (if any)
DO $$ 
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE schemaname = 'master_data' 
        AND tablename = 'pets'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON master_data.pets', policy_record.policyname);
        RAISE NOTICE 'Dropped policy: %', policy_record.policyname;
    END LOOP;
END $$;

-- Step 2: Ensure RLS is enabled
ALTER TABLE master_data.pets ENABLE ROW LEVEL SECURITY;

-- Step 3: Create policies for authenticated users

-- POLICY 1: SELECT - Users can view their own pets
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

-- POLICY 2: INSERT - Users can add their own pets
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

-- POLICY 3: UPDATE - Users can update their own pets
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

-- POLICY 4: DELETE - Users can delete their own pets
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

-- Step 4: Verify policies were created
SELECT 
    schemaname,
    tablename,
    policyname,
    cmd as operation,
    roles
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets'
ORDER BY policyname;

-- Step 5: Verify RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'master_data' 
AND tablename = 'pets';

-- Expected result: 4 policies created
-- authenticated_delete_own_pets
-- authenticated_insert_own_pets  
-- authenticated_select_own_pets
-- authenticated_update_own_pets
