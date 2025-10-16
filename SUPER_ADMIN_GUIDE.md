# Super Admin Management Guide

## Overview

In this pet management platform, there is **NO `user_roles` table with an `is_superadmin` column**. Instead, super admin privileges are managed through a multi-layered system.

## Super Admin Privilege System

### 1. Primary Method: Profile Privilege Level ✅

**Table:** `master_data.profiles`  
**Column:** `privilege_level`

**Valid values:**
- `platform_admin` - Highest level (Super Admin)
- `organization_admin` - Organization level
- `entity_admin` - Entity level (default)

**SQL to grant super admin:**
```sql
UPDATE master_data.profiles
SET privilege_level = 'platform_admin'
WHERE user_id = '<USER_UUID>';
```

### 2. Secondary Method: Role Assignment System

**Tables involved:**
- `global.platform_roles` - Defines available roles
- `global.user_role_assignments` - Links users to roles

**SQL to grant via role assignment:**
```sql
-- Insert into user_role_assignments
INSERT INTO global.user_role_assignments (
    user_id,
    user_platform_id,
    platform_role_id,
    is_active,
    assigned_at
) VALUES (
    '<USER_UUID>',
    '<USER_PLATFORM_ID>',
    '<PLATFORM_ADMIN_ROLE_ID>',
    true,
    NOW()
);
```

### 3. Hardcoded Email List (Immutable)

**Database Function:** `is_platform_admin()`

Currently hardcoded emails:
- `tony@fusionduotech.com`
- `janarthanmanojkumar852@gmail.com`

These emails **always** have super admin access regardless of database settings.

## How to Grant Super Admin Privileges

### Method A: Using the Helper Script (Easiest) 🚀

```bash
node grant-super-admin.cjs user@example.com
```

This script will:
1. Find the user profile
2. Update `privilege_level` to `platform_admin`
3. Create role assignment (if applicable)
4. Verify the changes

### Method B: Using SQL (Direct)

1. Open Supabase SQL Editor
2. Copy the SQL from `grant-super-admin.sql`
3. Replace `'USER_UUID'` with the actual user's UUID
4. Execute the script

### Method C: Hardcode Email (Permanent)

Update the `is_platform_admin()` function:

```sql
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT email FROM auth.users WHERE id = auth.uid()) 
    IN (
      'tony@fusionduotech.com',
      'janarthanmanojkumar852@gmail.com',
      'newadmin@example.com'  -- Add new email here
    ),
    false
  );
$$;
```

## Getting User UUID

### Option 1: From Supabase Dashboard
1. Go to Authentication → Users
2. Find the user
3. Copy their UUID

### Option 2: Using SQL
```sql
SELECT 
    p.user_id,
    p.email,
    p.full_name,
    p.user_platform_id,
    p.privilege_level
FROM master_data.profiles p
WHERE p.email = 'user@example.com';
```

### Option 3: Using the helper script
```bash
node check-user-roles-table.cjs
```

## Verifying Super Admin Status

### SQL Query:
```sql
SELECT 
    p.user_id,
    p.email,
    p.full_name,
    p.privilege_level,
    p.user_platform_id,
    ura.platform_role_id,
    pr.role_name,
    pr.privilege_level as role_privilege_level
FROM master_data.profiles p
LEFT JOIN global.user_role_assignments ura ON p.user_id = ura.user_id AND ura.is_active = true
LEFT JOIN global.platform_roles pr ON ura.platform_role_id = pr.id
WHERE p.email = 'user@example.com';
```

## Access Levels Explained

| Privilege Level | Access Scope | Can Manage |
|----------------|--------------|------------|
| `platform_admin` | Entire platform | All organizations, entities, users |
| `organization_admin` | Organization level | All entities within their org |
| `entity_admin` | Entity level (default) | Only their specific entity |

## Important Notes

⚠️ **User Must Re-Login**  
After granting super admin privileges, the user **must log out and log back in** for changes to take effect. This refreshes their JWT token with new privileges.

⚠️ **No `is_superadmin` Column**  
If you see references to `user_roles.is_superadmin`, that's from a different system (likely the organization-and-entities repo). This platform uses `profiles.privilege_level` instead.

⚠️ **Database Functions**  
RLS policies use functions like:
- `is_platform_admin()` - Checks if user is platform admin
- `get_user_privilege_level()` - Returns current privilege level
- `check_user_privilege_level()` - Validates privilege level

## Troubleshooting

### "Permission Denied" After Granting Admin
**Solution:** User needs to log out and log back in

### Changes Not Reflecting
**Check:**
1. Correct schema (master_data vs public vs global)
2. User has logged in at least once (profile exists)
3. user_id is not NULL in profiles table

### Can't Find User
**Solution:** User must have signed up and logged in at least once for profile to exist

## Files Created

- `grant-super-admin.sql` - Manual SQL script
- `grant-super-admin.cjs` - Automated Node.js script
- `SUPER_ADMIN_GUIDE.md` - This documentation

## Example: Making Tony a Super Admin

Tony (`tony@fusionduotech.com`) is already a super admin via:

1. ✅ Hardcoded in `is_platform_admin()` function
2. ✅ `privilege_level = 'platform_admin'` in profiles
3. ✅ Role assignment to platform_admin role

**His UUID:** `89af6091-a4a9-41bc-ab83-a9184da9bbe4`

## Security Considerations

- Super admins have **full access** to all data
- Role assignments can be revoked by setting `is_active = false`
- Hardcoded emails cannot be revoked without updating the function
- Always audit who has super admin access
- Consider using time-limited role assignments with `expires_at`
