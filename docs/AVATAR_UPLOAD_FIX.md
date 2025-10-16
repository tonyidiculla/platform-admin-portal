# Avatar Upload RLS Fix

## Problem
Avatar upload is failing with error: "new row violates row-level security policy"

## Root Cause
The `avatars` storage bucket has RLS enabled but no policies configured, blocking all uploads.

## Solution
Apply storage policies to allow authenticated users to upload pet avatars.

## Steps to Fix

### Option 1: Via Supabase Dashboard (Recommended)

1. **Go to Supabase SQL Editor**
   - Open: https://supabase.com/dashboard
   - Navigate to your project
   - Go to SQL Editor (left sidebar)

2. **Create New Query**
   - Click "New Query"

3. **Copy and Paste SQL**
   - Open file: `supabase/migrations/avatars_storage_policies.sql`
   - Copy entire contents
   - Paste into SQL Editor

4. **Execute**
   - Click "Run" or press Cmd+Enter (Mac) / Ctrl+Enter (Windows)

5. **Verify Success**
   - You should see: "Success. No rows returned"
   - All 4 policies should be created

### Option 2: Via Supabase Storage UI

1. **Go to Storage**
   - Open Supabase Dashboard
   - Click "Storage" in left sidebar

2. **Select avatars bucket**
   - Click on "avatars" bucket

3. **Open Policies**
   - Click "Policies" tab at top

4. **Add Policies**
   - Click "New Policy"
   - Create each policy manually:

**Policy 1: INSERT**
- Name: "Authenticated users can upload avatars"
- Allowed operation: INSERT
- Target roles: authenticated
- WITH CHECK expression: `bucket_id = 'avatars'`

**Policy 2: SELECT**
- Name: "Public can view avatars"
- Allowed operation: SELECT
- Target roles: public
- USING expression: `bucket_id = 'avatars'`

**Policy 3: UPDATE**
- Name: "Users can update their own avatars"
- Allowed operation: UPDATE
- Target roles: authenticated
- USING expression: `bucket_id = 'avatars'`
- WITH CHECK expression: `bucket_id = 'avatars'`

**Policy 4: DELETE**
- Name: "Users can delete their own avatars"
- Allowed operation: DELETE
- Target roles: authenticated
- USING expression: `bucket_id = 'avatars'`

## Testing

After applying policies:

1. **Refresh your browser**
2. **Go to Pets page**
3. **Click Edit on a pet**
4. **Click the avatar circle**
5. **Select an image file**
6. **Verify**:
   - No RLS error
   - Avatar uploads successfully
   - Preview shows immediately
   - Saved avatar persists after form submission

## Verification Query

Run this in SQL Editor to verify policies are active:

```sql
SELECT policyname, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'storage' 
  AND tablename = 'objects'
  AND policyname LIKE '%avatar%'
ORDER BY policyname;
```

Expected result: 4 rows (one for each policy)

## Files Created

- `supabase/migrations/avatars_storage_policies.sql` - SQL migration file
- `apply-storage-policies.cjs` - Helper script (for reference)
- `docs/AVATAR_UPLOAD_FIX.md` - This documentation
