# 🔧 Fixed: Column Name Error in RLS Policies

## Error Encountered
```
ERROR: 42703: column ura.role_id does not exist
```

## Root Cause
The RLS policies were referencing `ura.role_id`, but the actual column name in the `master_data.user_to_role_assignment` table is **`system_role_id`**.

## The Fix
Updated all admin role policy JOIN conditions from:
```sql
-- ❌ WRONG
JOIN master_data.platform_roles pr ON pr.id = ura.role_id
```

To:
```sql
-- ✅ CORRECT
JOIN master_data.platform_roles pr ON pr.id = ura.system_role_id
```

## Affected Policies (4 total)
1. **Platform admins can view all pets** (SELECT policy)
2. **Platform admins can insert pets anywhere** (INSERT policy)
3. **Platform admins can update any pet** (UPDATE policy)
4. **Platform admins can delete any pet** (DELETE policy)

## Table Structure Reference

### `master_data.user_to_role_assignment`
Based on the organization-and-entities project migrations:
```sql
CREATE TABLE user_role_assignments (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  system_role_id UUID NOT NULL,  -- ✅ Correct column name
  hospital_id UUID,
  is_active BOOLEAN DEFAULT true,
  assigned_by UUID,
  assigned_at TIMESTAMP,
  expires_at TIMESTAMP,
  ...
);
```

## File Status
✅ **`supabase/migrations/pets_rls_policies_fixed.sql`** - ALL FIXES APPLIED
- Changed all 4 admin policies to use `system_role_id`
- Changed all 4 user policies to use `master_data.profiles`
- Changed all admin role checks to use `master_data.user_to_role_assignment`
- Ready to apply in Supabase SQL Editor

## Verification After Applying

### 1. Check All Policies Created
```sql
SELECT policyname, cmd 
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets'
ORDER BY policyname;
```

Expected: 9 policies

### 2. Test Admin Policy
```sql
-- Should return true if you're an admin
SELECT EXISTS (
  SELECT 1 
  FROM master_data.user_to_role_assignment ura
  JOIN master_data.platform_roles pr ON pr.id = ura.system_role_id
  WHERE ura.user_id = auth.uid()
  AND pr.role_name IN ('platform_admin', 'super_admin')
);
```

### 3. Test Pet Access
```sql
-- Regular user should only see their pets
SELECT * FROM master_data.pets;

-- Admin should see all pets
SELECT * FROM master_data.pets;
```

## Summary of All Fixes Made

| Issue | Fix |
|-------|-----|
| `relation "profiles" does not exist` | Added `master_data.` schema prefix |
| `column ura.role_id does not exist` | Changed to `ura.system_role_id` |

## Ready to Apply!
The SQL file now has all the correct:
- ✅ Schema prefixes (`master_data.profiles`, `master_data.user_to_role_assignment`, `master_data.platform_roles`)
- ✅ Column names (`system_role_id` instead of `role_id`)
- ✅ User ownership logic (using `user_platform_id`)

---

**Status**: 🟢 All errors fixed - ready to run in Supabase SQL Editor!
