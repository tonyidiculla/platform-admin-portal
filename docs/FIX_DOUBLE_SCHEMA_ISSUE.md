# 🐛 Double Schema Reference Issue - FIXED

## Problem Description

When fetching pets data, the API was trying to query `master_data.master_data.profiles` instead of `master_data.profiles`, causing the query to fail.

## Root Cause

The issue occurs due to **schema stacking** when both the Supabase client configuration AND RLS policies specify the schema name:

```typescript
// Client configuration (lib/supabase/client.ts)
createBrowserClient<Database>(supabaseUrl, supabaseAnonKey, {
  db: { schema: 'master_data' as any }  // ← Sets default schema
})
```

```sql
-- RLS Policy (supabase/migrations/pets_rls_policies.sql)
USING (
  user_platform_id IN (
    SELECT user_platform_id 
    FROM master_data.profiles  -- ← Explicitly names schema
    WHERE id = auth.uid()
  )
)
```

### What Happens:
1. Client sets search path to `master_data`
2. RLS policy references `master_data.profiles`
3. Supabase interprets this as: `master_data` (from client) + `master_data.profiles` (from policy)
4. Result: Query tries to access `master_data.master_data.profiles` ❌

## The Solution

**Remove schema prefixes from table references inside RLS policies** when the client has a default schema configured.

### ❌ Before (Incorrect):
```sql
CREATE POLICY "Users can view their own pets"
  ON master_data.pets  -- ← Keep schema here (this is fine)
  FOR SELECT
  TO authenticated
  USING (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles  -- ❌ REMOVE schema prefix here
      WHERE id = auth.uid()
    )
  );
```

### ✅ After (Correct):
```sql
CREATE POLICY "Users can view their own pets"
  ON master_data.pets  -- ← Keep schema here (this is fine)
  FOR SELECT
  TO authenticated
  USING (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM profiles  -- ✅ No schema prefix
      WHERE id = auth.uid()
    )
  );
```

## Rules for Schema References in RLS

| Location | Schema Prefix | Example | Why |
|----------|---------------|---------|-----|
| `CREATE POLICY ... ON` | **Keep** | `ON master_data.pets` | Specifies which table the policy applies to |
| `USING/WITH CHECK subqueries` | **Remove** | `FROM profiles` | Inherits schema from client configuration |
| `ALTER TABLE` | **Keep** | `ALTER TABLE master_data.pets` | DDL requires explicit schema |

## Files Updated

1. **`supabase/migrations/pets_rls_policies_fixed.sql`** - NEW ✨
   - All RLS policies corrected
   - Schema prefixes removed from subqueries
   - Ready to apply

2. **Original file preserved**: `pets_rls_policies.sql` (for reference)

## How to Apply the Fix

### Option 1: Apply New Policies (Recommended)
```bash
# Run the fixed SQL file in Supabase SQL Editor
cat supabase/migrations/pets_rls_policies_fixed.sql
```

Then paste into Supabase Dashboard → SQL Editor → Run

### Option 2: Drop and Recreate
```sql
-- Drop all existing policies first
DROP POLICY IF EXISTS "Service role has full access to pets" ON master_data.pets;
DROP POLICY IF EXISTS "Users can view their own pets" ON master_data.pets;
DROP POLICY IF EXISTS "Users can insert their own pets" ON master_data.pets;
DROP POLICY IF EXISTS "Users can update their own pets" ON master_data.pets;
DROP POLICY IF EXISTS "Users can delete their own pets" ON master_data.pets;
DROP POLICY IF EXISTS "Platform admins can view all pets" ON master_data.pets;
DROP POLICY IF EXISTS "Platform admins can insert pets anywhere" ON master_data.pets;
DROP POLICY IF EXISTS "Platform admins can update any pet" ON master_data.pets;
DROP POLICY IF EXISTS "Platform admins can delete any pet" ON master_data.pets;

-- Then run pets_rls_policies_fixed.sql
```

## Verification

After applying the fixed policies, verify they work correctly:

### 1. Check RLS is Enabled
```sql
SELECT rowsecurity 
FROM pg_tables 
WHERE schemaname = 'master_data' 
AND tablename = 'pets';
-- Expected: true
```

### 2. List All Policies
```sql
SELECT policyname, cmd 
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets';
-- Expected: 9 policies
```

### 3. Test Frontend Query
```typescript
// Should work now without double-schema error
const { data, error } = await supabase
  .from('pets')
  .select('*')

console.log(data) // ✅ Should return pets
console.log(error) // Should be null
```

## Why This Happens in Supabase

Supabase's RLS policies are evaluated in the context of the **database session**, not the client. When you set:

```typescript
db: { schema: 'master_data' }
```

This changes the **search_path** for the session. Any unqualified table name (like `profiles`) will be looked up in the search path first, then fall back to `public`.

However, if you qualify the table name (`master_data.profiles`), PostgreSQL interprets this **relative to the current search path**, creating:
- Current path: `master_data`
- Qualified name: `master_data.profiles`
- Resolved to: `master_data.master_data.profiles` ❌

## Best Practices Going Forward

### ✅ DO:
- Set schema in client configuration for convenience
- Use unqualified table names in RLS policy subqueries
- Use qualified names in DDL statements (CREATE TABLE, ALTER TABLE)
- Document your schema configuration clearly

### ❌ DON'T:
- Mix qualified and unqualified names inconsistently
- Assume client schema config doesn't affect RLS policies
- Forget to test RLS policies after changing client config

## Related Files

- `/lib/supabase/client.ts` - Client schema configuration
- `/lib/hooks/use-pets.ts` - Hook that uses the client
- `/supabase/migrations/pets_rls_policies.sql` - Original (has issue)
- `/supabase/migrations/pets_rls_policies_fixed.sql` - Fixed version ✅
- `/app/pets/page.tsx` - Frontend that displays pets

## Testing Checklist

- [ ] Apply `pets_rls_policies_fixed.sql` in Supabase SQL Editor
- [ ] Verify 9 policies created
- [ ] Test frontend loads without errors
- [ ] Verify users can see their own pets
- [ ] Verify users cannot see other users' pets
- [ ] Verify platform admins can see all pets
- [ ] Check browser console for any schema errors

---

**Status**: 🟢 Issue identified and fixed!  
**Next Step**: Apply the fixed RLS policies in Supabase SQL Editor
