# 🔍 RLS Schema Resolution - The Real Issue

## The Problem

We encountered TWO separate but related issues:

### Issue 1: RLS policies need explicit schema
```sql
-- ❌ DOESN'T WORK
FROM profiles  -- PostgreSQL doesn't know which schema

-- ✅ WORKS
FROM master_data.profiles  -- Explicit schema reference
```

### Issue 2: Client schema configuration causes double reference
```typescript
// Client config
db: { schema: 'master_data' }

// Query
.from('pets')  // Becomes master_data.pets ✅

// But in RLS policy context, this could cause issues
```

## The Real Solution

**RLS policies execute in database context, NOT client context.**

The client's `db: { schema: 'master_data' }` only affects:
- Your `.from('table_name')` calls
- Your queries made through the Supabase client

It does NOT affect:
- How PostgreSQL evaluates RLS policies
- The search_path when RLS runs

## Correct Approach

### Keep Schema Prefix in RLS Policies
```sql
CREATE POLICY "Users can view their own pets"
  ON master_data.pets
  FOR SELECT
  TO authenticated
  USING (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles  -- ✅ Must be explicit
      WHERE id = auth.uid()
    )
  );
```

### Remove Schema Config from Client (Alternative)
```typescript
// Option 1: Remove schema config entirely
export const supabase = createBrowserClient<Database>(
  supabaseUrl, 
  supabaseAnonKey
  // No db.schema configuration
)

// Then in queries, specify table explicitly
.from('master_data.pets')  // Full table name
```

### Or Set Search Path in Database (Best for multi-schema)
```sql
-- Set default search_path for your database role
ALTER ROLE authenticated SET search_path TO master_data, public;
```

## Why the Confusion?

The Supabase client `schema` option is primarily for the **PostgREST API layer**, not for RLS evaluation. RLS policies always need explicit schema references or a database-level search_path configuration.

