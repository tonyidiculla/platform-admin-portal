-- Grant Super Admin Privileges to a User
-- Replace 'USER_UUID' with the actual auth.users.id

-- Method 1: Set privilege_level in profiles table (Primary method)
UPDATE master_data.profiles
SET privilege_level = 'platform_admin'
WHERE user_id = 'USER_UUID';

-- Verify the update
SELECT 
    user_id,
    email,
    full_name,
    user_platform_id,
    privilege_level,
    is_active
FROM master_data.profiles
WHERE user_id = 'USER_UUID';

-- Method 2: Create role assignment (if using role-based system)
-- First, ensure platform_admin role exists in platform_roles
DO $$
DECLARE
    v_platform_role_id UUID;
    v_user_platform_id TEXT;
BEGIN
    -- Get or create platform_admin role
    SELECT id INTO v_platform_role_id
    FROM global.platform_roles
    WHERE role_name = 'platform_admin';
    
    IF v_platform_role_id IS NULL THEN
        INSERT INTO global.platform_roles (
            role_name,
            role_display_name,
            privilege_level,
            is_active
        ) VALUES (
            'platform_admin',
            'Platform Administrator',
            1000,
            true
        ) RETURNING id INTO v_platform_role_id;
    END IF;
    
    -- Get user's platform_id
    SELECT user_platform_id INTO v_user_platform_id
    FROM master_data.profiles
    WHERE user_id = 'USER_UUID';
    
    -- Create role assignment
    INSERT INTO global.user_role_assignments (
        user_id,
        user_platform_id,
        platform_role_id,
        is_active,
        assigned_at,
        assigned_by
    ) VALUES (
        'USER_UUID',
        v_user_platform_id,
        v_platform_role_id,
        true,
        NOW(),
        'USER_UUID'
    )
    ON CONFLICT (user_id, platform_role_id) 
    DO UPDATE SET 
        is_active = true,
        updated_at = NOW();
    
    RAISE NOTICE 'Super admin privileges granted successfully!';
END $$;

-- Verify role assignment
SELECT 
    ura.user_id,
    ura.user_platform_id,
    pr.role_name,
    pr.role_display_name,
    pr.privilege_level,
    ura.is_active,
    ura.assigned_at
FROM global.user_role_assignments ura
JOIN global.platform_roles pr ON ura.platform_role_id = pr.id
WHERE ura.user_id = 'USER_UUID'
  AND ura.is_active = true;

-- Method 3: Add email to hardcoded admin list (requires creating/updating function)
-- This is already done for tony@fusionduotech.com
-- To add another email, update the is_platform_admin() function:
/*
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT email FROM auth.users WHERE id = auth.uid()) 
    IN ('tony@fusionduotech.com', 'janarthanmanojkumar852@gmail.com', 'NEW_EMAIL@example.com'),
    false
  );
$$;
*/
