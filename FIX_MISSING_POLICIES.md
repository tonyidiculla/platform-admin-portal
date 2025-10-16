# Missing RLS Policies - Fix Instructions

## Problem
The pets table has **NO RLS policies applied**, which means:
- Users cannot query their pets (even with correct authentication)
- All queries are blocked by Row Level Security
- The migration files exist but haven't been applied to Supabase

## Solution

### Step 1: Apply RLS Policies to Supabase

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Select your project

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New query"

3. **Copy and Run the SQL**
   - Open file: `APPLY_PETS_RLS_POLICIES.sql`
   - Copy ALL the SQL content
   - Paste into Supabase SQL Editor
   - Click "Run" button

4. **Verify Results**
   You should see output showing:
   ```
   ✅ 4 policies created:
   - authenticated_delete_own_pets
   - authenticated_insert_own_pets
   - authenticated_select_own_pets
   - authenticated_update_own_pets
   
   ✅ RLS enabled: true
   ```

### Step 2: Log Out and Log Back In

After applying the policies:
1. Go to your app: `http://localhost:4000`
2. **LOG OUT** completely
3. **LOG BACK IN** with: `tony@fusionduotech.com`
4. Navigate to `/pets`
5. **Giorno will appear!** 🎉

## Why This Happens

Migration files in your local repository are **NOT automatically applied** to Supabase. You must either:
- Run them manually in Supabase SQL Editor (✅ Recommended)
- Use Supabase CLI to apply migrations
- Set up automatic migration deployment

## What the Policies Do

### Policy 1: SELECT (View Pets)
```sql
CREATE POLICY "authenticated_select_own_pets"
USING (
    user_platform_id IN (
        SELECT user_platform_id
        FROM master_data.profiles
        WHERE user_id = auth.uid()
    )
);
```
Allows users to view only their own pets (matching user_platform_id).

### Policy 2: INSERT (Add Pets)
Allows users to add pets, but only with their own user_platform_id.

### Policy 3: UPDATE (Edit Pets)
Allows users to update only their own pets.

### Policy 4: DELETE (Remove Pets)
Allows users to delete only their own pets.

## How to Check if Policies Exist

Run this in Supabase SQL Editor:
```sql
SELECT 
    policyname,
    cmd as operation,
    roles
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets'
ORDER BY policyname;
```

**If empty** → No policies (current issue)  
**If 4 rows** → Policies applied ✅

## Alternative: Use Supabase CLI

If you have Supabase CLI installed:
```bash
cd /Users/tonyidiculla/Developer/platform-admin-portal
supabase db push
```

This will apply all pending migrations.

## Files Reference

- `APPLY_PETS_RLS_POLICIES.sql` - SQL to run in Supabase (THIS FILE)
- `supabase/migrations/complete_pets_rls_fix.sql` - Original migration
- `CURRENT_STATUS.md` - Overall status
- `SUPER_ADMIN_GUIDE.md` - Admin management

## Expected Timeline

1. **Apply SQL** → 30 seconds
2. **Log out/in** → 30 seconds
3. **View pets** → Instant ✅

Total time: ~1 minute

---

## Quick Checklist

- [ ] Open Supabase Dashboard SQL Editor
- [ ] Copy SQL from `APPLY_PETS_RLS_POLICIES.sql`
- [ ] Run SQL in Supabase
- [ ] Verify 4 policies created
- [ ] Log out of app
- [ ] Log back in
- [ ] Navigate to /pets
- [ ] See Giorno! 🎉

---

**Status:** ⏳ Waiting for you to apply SQL  
**Date:** 12 October 2025  
**Priority:** HIGH - Required for pets to show
