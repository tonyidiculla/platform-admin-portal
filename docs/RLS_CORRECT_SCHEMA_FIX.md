# RLS Policies Correction: Why system_role_id Doesn't Exist

## The Problem

The previous RLS policies (`pets_rls_policies_fixed.sql`) referenced tables and columns that **don't exist** in the platform-admin-portal project:

❌ **Referenced but DON'T EXIST:**
- `master_data.user_to_role_assignment` table
- `system_role_id` column  
- `master_data.platform_roles` table with the structure assumed

## Root Cause: Cross-Project Confusion

The semantic searches returned results from the **organization-and-entities** project, which has a different database schema:

### organization-and-entities Schema:
```sql
CREATE TABLE public.user_role_assignments (
    user_id UUID,
    system_role_id UUID,  -- ❌ This column name
    ...
);
```

### platform-admin-portal Schema:
```sql
CREATE TABLE global.user_role_assignments (
    user_id UUID,
    platform_role_id UUID,  -- ✅ Different column name
    ...
);
```

## Why Admin Policies Weren't Needed

The 4 "admin" policies in the original file were completely unnecessary:

1. **Pets are user-owned**, not organization-owned
2. Pet management doesn't require admin-level access
3. The pet data model is: `user_platform_id` → `profiles` → `auth.uid()`
4. Platform admins can use the **service role** for administrative access

## The Correct Solution

### File: `pets_rls_policies_simple.sql`

**5 policies total:**

1. ✅ **Service role bypass** - Full access for backend operations
2. ✅ **User SELECT** - Users can view their own pets
3. ✅ **User INSERT** - Users can add pets
4. ✅ **User UPDATE** - Users can modify their pets  
5. ✅ **User DELETE** - Users can remove their pets

**Tables referenced (all verified to exist):**
- ✅ `master_data.pets` - Main table
- ✅ `master_data.profiles` - User verification via user_platform_id
- ✅ `auth.uid()` - Built-in Supabase function

**Ownership chain:**
```
auth.uid() 
  ↓
profiles.user_id = auth.uid()
  ↓
profiles.user_platform_id = pets.user_platform_id
  ↓
ACCESS GRANTED
```

## How to Apply

```bash
# Connect to your Supabase database
psql $DATABASE_URL

# Apply the correct policies
\i supabase/migrations/pets_rls_policies_simple.sql

# Verify policies were created
SELECT policyname, cmd, roles::text[] 
FROM pg_policies 
WHERE schemaname = 'master_data' AND tablename = 'pets'
ORDER BY policyname;
```

Expected output: **5 policies**

## Lessons Learned

1. **Always verify table structure** before writing RLS policies
2. **Check which project** search results are coming from
3. **Start simple** - don't add admin policies unless needed
4. **Test assumptions** - `system_role_id` vs `platform_role_id`
5. **Document ownership model** - who owns what data?

## Next Steps

1. ✅ Apply `pets_rls_policies_simple.sql` migration
2. ✅ Test with authenticated user session
3. ✅ Verify Pet Registry UI shows user's pets
4. ⏳ Add owner name JOIN to display
5. ⏳ Connect EMR medical records count
