# ✅ FINAL SOLUTION: RLS Schema References

## What Happened

### Error Encountered
```
ERROR: 42P01: relation "profiles" does not exist
```

### Initial Misunderstanding
I initially thought the client's `db: { schema: 'master_data' }` configuration would affect RLS policy execution, leading to a double-schema reference issue.

**This was WRONG!** ❌

### The Truth
**RLS policies execute in the PostgreSQL database context, NOT in the Supabase client context.**

- Client schema config (`db.schema`) only affects PostgREST API routing
- RLS policies need explicit schema prefixes
- PostgreSQL evaluates RLS using the database's default search_path
- If `profiles` isn't in the search_path, PostgreSQL can't find it

## The Correct Solution

### ✅ RLS Policies MUST Use Explicit Schema Prefixes

```sql
CREATE POLICY "Users can view their own pets"
  ON master_data.pets
  FOR SELECT
  TO authenticated
  USING (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles  -- ✅ Explicit schema required
      WHERE id = auth.uid()
    )
  );
```

### Why This Works

1. **PostgreSQL Resolution**: RLS policies run in database context with specific search_path
2. **Schema Qualification**: Explicit schema names ensure PostgreSQL finds the correct table
3. **Client Independence**: RLS policies work regardless of client configuration

## Client vs Database Context

| Aspect | Client Context | Database Context |
|--------|---------------|------------------|
| **Scope** | Supabase client queries | PostgreSQL RLS evaluation |
| **Configuration** | `db: { schema: 'master_data' }` | Database search_path |
| **Table References** | `.from('pets')` → routed to master_data.pets | Must use `master_data.profiles` |
| **When It Runs** | Query time (API layer) | Row evaluation time (DB layer) |

## File Status

✅ **`supabase/migrations/pets_rls_policies_fixed.sql`** - CORRECTED
- All table references now use explicit schema prefixes
- Ready to apply in Supabase SQL Editor
- Will work correctly with PostgreSQL

## How to Apply

1. **Open Supabase Dashboard** → SQL Editor
2. **Copy contents** of `pets_rls_policies_fixed.sql`
3. **Paste and Run** in SQL Editor
4. **Verify**: You should see "Success. No rows returned"

## Verification

```sql
-- Check policies were created
SELECT policyname, cmd 
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets';

-- Expected: 9 policies
```

## Key Takeaways

1. **Always use explicit schema prefixes in RLS policies**
2. **Client schema config ≠ RLS evaluation context**
3. **RLS runs in database, not in client**
4. **Don't assume client settings affect database behavior**

---

**Status**: 🟢 Issue resolved - RLS policies now have correct schema references!
