# Schema Configuration Fix

## Problem
The Supabase client was configured with a default schema at the client level:
```typescript
createBrowserClient<Database>(supabaseUrl, supabaseAnonKey, {
  db: { schema: 'master_data' as any }
})
```

This caused a **double schema prefix** issue:
- Client adds `master_data.` prefix automatically
- Code also adds `master_data.` prefix explicitly
- Result: `master_data.master_data.profiles` ❌

## Console Error
```
master_data.profiles schema not yet accessible via API: 
Could not find the table 'master_data.master_data.profiles' in the schema cache
```

## Solution Applied

### 1. Removed Schema Configuration from Client
**File:** `lib/supabase/client.ts`

**Before:**
```typescript
return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey, {
  db: { schema: 'master_data' as any }
})
```

**After:**
```typescript
return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
```

### 2. Updated Queries to Explicitly Specify Schema
**File:** `lib/hooks/use-pets.ts`

**Before:**
```typescript
const { data, error } = await supabase
  .from('pets')
  .select('*')
```

**After:**
```typescript
const { data, error } = await supabase
  .schema('master_data' as any)
  .from('pets')
  .select('*')
```

## Why This Approach?

### Option 1: Client-level Schema (What We Removed) ❌
- Sets schema once for all queries
- **Problem:** Causes double prefixing when code also specifies schema
- **Problem:** Not flexible for multi-schema queries

### Option 2: Query-level Schema (What We Use Now) ✅
- Explicitly specify schema per query
- No double prefixing
- Clear and explicit
- Flexible for different schemas

## API Access Flow

```
JavaScript Code
    ↓
Supabase JS Client
    ↓
PostgREST REST API
    ↓
PostgreSQL Database (master_data schema)
```

## Key Facts

1. **Supabase JS Client uses REST API** - All queries go through PostgREST
2. **Hooks are just wrappers** - They don't change data access, just add React state management
3. **Schema must be specified explicitly** - Either at client level OR query level (NOT BOTH)
4. **RPC is optional** - Only needed for complex logic or non-exposed schemas

## Other Files That May Need Updates

If you have other queries to `master_data` tables, update them to use:

```typescript
await supabase
  .schema('master_data' as any)
  .from('table_name')
  .select('*')
```

### Files to Check:
- `lib/services/profileService.ts` - Profile queries
- `lib/services/fetchUserPrivileges.ts` - User privileges
- Any component directly using `supabase.from('table')`

## Testing

After this change:
1. ✅ Refresh browser
2. ✅ Check console logs
3. ✅ Verify pets data loads
4. ✅ Confirm no more double schema prefix errors

## Expected Console Output

**Before:**
```
master_data.profiles schema not yet accessible via API: 
Could not find the table 'master_data.master_data.profiles' in the schema cache
✅ Fetched 0 pets
```

**After:**
```
🐾 Fetching pets from database...
✅ Fetched 5 pets
```
