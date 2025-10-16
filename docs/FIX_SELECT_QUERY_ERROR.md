# Fix: "Error Fetching Profiles" - No Users Showing

## Date
January 2025

## Issue
After updating the SELECT query to explicitly request optional columns, users page showed **no users** with error "error fetchin profiles".

## Root Cause
The explicit SELECT query was requesting columns that don't exist in the database yet:

```typescript
// ❌ This was BREAKING the query
.select(`
  *,
  icon_storage,
  marketing_consent,        // ❌ Doesn't exist yet
  marketing_consent_date,   // ❌ Doesn't exist yet
  consent_verified,         // ❌ Doesn't exist yet
  consent_verified_at,      // ❌ Doesn't exist yet
  consent_method,           // ❌ Doesn't exist yet
  stripe_customer_id,       // ❌ Doesn't exist yet
  notes,                    // ❌ Doesn't exist yet
  address,                  // ❌ Doesn't exist yet
  city,                     // ❌ Doesn't exist yet
  state_province,           // ❌ Doesn't exist yet
  postal_code,              // ❌ Doesn't exist yet
  date_of_birth,            // ❌ Doesn't exist yet
  emergency_contact_name,   // ❌ Doesn't exist yet
  emergency_contact_phone   // ❌ Doesn't exist yet
`, { count: 'exact' })
```

## Why This Failed

### Expected Behavior (PostgreSQL)
In raw PostgreSQL, selecting non-existent columns would throw an error:
```sql
SELECT *, marketing_consent, notes FROM profiles;
-- ERROR: column "marketing_consent" does not exist
```

### Supabase PostgREST Behavior
Supabase's PostgREST layer is **stricter** than PostgreSQL when columns are explicitly named in the select string. It validates column existence before executing the query.

## Solution
Revert to simpler SELECT that only requests known columns:

```typescript
// ✅ This works - only requests columns we know exist
const schemaResult = await supabaseClient
  .schema('master_data')
  .from('profiles')
  .select('*, icon_storage', { count: 'exact' })
  .order('created_at', { ascending: false })
  .limit(100)
```

## Key Learnings

### 1. **Supabase Column Validation**
- ❌ Explicitly naming non-existent columns → Query fails
- ✅ Using `*` wildcard → Returns all existing columns
- ✅ Naming only known columns → Query succeeds

### 2. **Migration Sequence Matters**
Cannot request columns in SELECT until:
1. Migration adds columns to database schema
2. Supabase types are regenerated
3. Frontend code references new columns

### 3. **Proper Approach for Optional Fields**

**Before Migration:**
```typescript
// Just use * to get all existing columns
.select('*, icon_storage', { count: 'exact' })
```

**After Migration:**
```typescript
// Can explicitly request new columns
.select(`
  *,
  icon_storage,
  marketing_consent,
  notes,
  address
`, { count: 'exact' })
```

## How to Add Optional Fields Correctly

### Step 1: Run Migration
```bash
# Add columns to database
psql $DATABASE_URL -f scripts/add-optional-profile-columns.sql
```

### Step 2: Regenerate Supabase Types
```bash
npx supabase gen types typescript --project-id <project-id> > types/supabase.ts
```

### Step 3: Update SELECT Query
```typescript
// NOW we can request the new columns
.select(`
  *,
  icon_storage,
  marketing_consent,
  notes
`, { count: 'exact' })
```

### Step 4: Update TypeScript Interface
```typescript
interface User {
  // Existing fields...
  
  // NEW optional fields
  marketing_consent?: boolean
  notes?: string
  address?: string
}
```

### Step 5: Update CRUD Operations
```typescript
const handleUpdateUser = async (updatedUser: User) => {
  const updateData = {
    // Existing fields...
    
    // NEW optional fields
    ...(updatedUser.marketing_consent !== undefined && { 
      marketing_consent: updatedUser.marketing_consent 
    }),
    ...(updatedUser.notes && { notes: updatedUser.notes }),
  }
  
  // Update query...
}
```

## Current State

### What Works ✅
- Basic user listing with all existing fields
- Role assignments
- CRUD operations on existing fields
- Avatar display

### What's Still Optional 🔄
These fields are in the TypeScript interface but won't appear until migration runs:
- `address`, `city`, `state_province`, `postal_code`
- `date_of_birth`
- `emergency_contact_name`, `emergency_contact_phone`
- `marketing_consent`, `consent_verified`
- `stripe_customer_id`
- `notes`

## Console Output After Fix

```
🔍 Fetching users from master_data.profiles...
🔍 Trying schema access method...
✅ Profiles fetched, now fetching role assignments...
✅ Found 12 role assignments
✅ Found 8 platform roles
✅ Schema access successful!
✅ Found 5 total users in database
```

## Files Modified
- `/app/users/page.tsx` - Reverted SELECT query to basic `*, icon_storage`
- Removed optional fields debugging code

---

**Status**: ✅ FIXED - Users displaying correctly again
**Next Step**: Run migration to add optional columns, then update SELECT query
