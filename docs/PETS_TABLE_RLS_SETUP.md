# Pets Table RLS Setup Guide

## Overview

This guide explains the Row Level Security (RLS) policies for the `master_data.pets` table and how to set them up properly.

## Current Status

- ✅ **Table exists**: `master_data.pets`
- ✅ **Table is accessible**: Both service role and anon key can query it
- 📊 **Current records**: 0 pets in the table
- ⚠️ **RLS Status**: Unknown (needs verification)

## Why RLS is Important

Row Level Security (RLS) is crucial for:

1. **User Privacy**: Ensures users can only see their own pets
2. **Data Ownership**: Prevents unauthorized access to other users' pet information
3. **Compliance**: Meets security requirements for healthcare data
4. **Role-based Access**: Different access levels for pet owners, admins, and service accounts

## RLS Policy Structure

### 1. Service Role Policy
**Purpose**: Backend operations and admin tools  
**Access**: Full access to all pets (bypasses RLS)  
**Usage**: Server-side operations, data imports, admin dashboard

```sql
CREATE POLICY "Service role has full access to pets"
  ON master_data.pets
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
```

### 2. User Ownership-Based Policies (Pet Owners)

**Key Concept**: Pets are owned by **users**, not organizations. The `user_platform_id` in the pets table links to `platform_id` in the profiles table.

#### 2a. SELECT Policy
**Purpose**: Users can view their own pets  
**Logic**: Matches `user_platform_id` from user's profile

```sql
CREATE POLICY "Users can view their own pets"
  ON master_data.pets
  FOR SELECT
  TO authenticated
  USING (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );
```

#### 2b. INSERT Policy
**Purpose**: Users can create pets for themselves  
**Validation**: Ensures `user_platform_id` matches user's profile

```sql
CREATE POLICY "Users can insert their own pets"
  ON master_data.pets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );
```

#### 2c. UPDATE Policy
**Purpose**: Users can modify their own pets  
**Protection**: Prevents users from modifying other users' pets or transferring ownership

```sql
CREATE POLICY "Users can update their own pets"
  ON master_data.pets
  FOR UPDATE
  TO authenticated
  USING (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );
```

#### 2d. DELETE Policy
**Purpose**: Users can delete their own pets  
**Safety**: Prevents accidental deletion of other users' pets

```sql
CREATE POLICY "Users can delete their own pets"
  ON master_data.pets
  FOR DELETE
  TO authenticated
  USING (
    user_platform_id IN (
      SELECT user_platform_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );
```

### 3. Platform Admin Policies

Platform admins (users with `platform_admin` or `super_admin` role) get access to all pets across all users:

- ✅ View all pets from all users
- ✅ Create pets for any user
- ✅ Update any pet
- ✅ Delete any pet

These policies check the `master_data.user_to_role_assignment` and `master_data.platform_roles` tables.

## Setup Instructions

### Step 1: Run RLS Migration

Open Supabase SQL Editor and run the migration file:

```bash
supabase/migrations/pets_rls_policies.sql
```

Or copy the contents and execute in SQL Editor.

### Step 2: Verify RLS is Enabled

Run this query:

```sql
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'master_data' 
AND tablename = 'pets';
```

Expected result: `rls_enabled = true`

### Step 3: Check Policies

List all policies:

```sql
SELECT 
  policyname,
  permissive,
  roles,
  cmd as operation
FROM pg_policies
WHERE schemaname = 'master_data' 
AND tablename = 'pets'
ORDER BY policyname;
```

You should see 8-10 policies:
- 1 for service role
- 4 for organization users (SELECT, INSERT, UPDATE, DELETE)
- 4 for platform admins (SELECT, INSERT, UPDATE, DELETE)

## Testing RLS Policies

### Test 1: Service Role Access
Service role should have full access:

```javascript
const { data, error } = await supabaseAdmin
  .from('pets')
  .select('*');
// Should return all pets
```

### Test 2: Authenticated User Access
Regular user should only see their own pets:

```javascript
const { data, error } = await supabase
  .from('pets')
  .select('*');
// Should return only pets where user_platform_id matches user's platform_id
```

### Test 3: Anonymous Access
Anonymous users should be blocked:

```javascript
const { data, error } = await supabaseAnon
  .from('pets')
  .select('*');
// Should return error or empty array
```

### Test 4: Pet Ownership Prevention
User should not be able to update other users' pets:

```javascript
const { data, error } = await supabase
  .from('pets')
  .update({ name: 'New Name' })
  .eq('id', 'pet-from-other-user');
// Should fail with RLS error
```

## Frontend Integration

### Update Supabase Client

Make sure your Supabase client uses the `master_data` schema:

```typescript
// lib/supabase/client.ts
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    db: { schema: 'master_data' },
  }
);
```

### Example Queries

#### Fetch User's Pets
```typescript
const { data: pets, error } = await supabase
  .from('pets')
  .select('*')
  .order('created_at', { ascending: false });
```

#### Create New Pet
```typescript
// Get user's user_platform_id first
const { data: profile } = await supabase
  .from('profiles')
  .select('user_platform_id')
  .eq('id', user.id)
  .single();

const { data, error } = await supabase
  .from('pets')
  .insert({
    name: 'Max',
    species: 'canine',
    breed: 'Golden Retriever',
    user_platform_id: profile.user_platform_id, // Must match user's user_platform_id
    age: 5,
    weight: 32,
    color: 'Golden',
    gender: 'Male',
    date_of_birth: '2020-01-15',
    is_active: true,
    // ... other fields
  })
  .select()
  .single();
```

#### Update Pet
```typescript
const { data, error } = await supabase
  .from('pets')
  .update({ 
    weight: 32.5,
    updated_at: new Date().toISOString()
  })
  .eq('id', petId)
  .select()
  .single();
```

## Common Issues and Solutions

### Issue 1: "Could not find the table 'public.pets'"
**Cause**: Supabase client not configured for master_data schema  
**Solution**: Add `db: { schema: 'master_data' }` to client config

### Issue 2: Empty results despite data existing
**Cause**: RLS blocking access, user_platform_id doesn't match  
**Solution**: Check user's platform_id in profiles table matches pets.user_platform_id

### Issue 3: Cannot insert pets
**Cause**: user_platform_id doesn't match user's platform_id  
**Solution**: Ensure user_platform_id is from user's profile.platform_id

### Issue 4: Admin can't see all pets
**Cause**: User doesn't have platform_admin role  
**Solution**: Check user_to_role_assignment and platform_roles tables

## Security Best Practices

1. **Always Enable RLS**: Never disable RLS on production tables
2. **Test Policies**: Verify each policy works as expected
3. **Audit Logs**: Consider adding trigger for pet data changes
4. **Service Role Key**: Keep service role key secure, server-side only
5. **Ownership Validation**: Always validate user_platform_id matches user's platform_id on insert/update
6. **Prevent Transfer**: WITH CHECK clause prevents transferring pets to other users
7. **Soft Deletes**: Consider using `deleted_at` instead of hard deletes

## Related Tables

The pets table RLS policies depend on:

- `master_data.profiles` - User user_platform_id mapping (for pet ownership)
- `master_data.user_to_role_assignment` - User role assignments
- `master_data.platform_roles` - Role definitions
- `master_data.species` - Species reference data
- `master_data.breeds` - Breed reference data

**Important Relationship:**
- `pets.user_platform_id` = `profiles.user_platform_id` (establishes pet ownership)
- Direct match on user_platform_id column in both tables
- Users own pets directly, NOT through organizations

Make sure these tables also have appropriate RLS policies!

## Next Steps

1. ✅ Apply RLS policies using the migration file
2. ✅ Verify policies are active
3. ✅ Test with different user roles
4. ✅ Update frontend code to use master_data schema
5. ✅ Add sample pet data for testing
6. ✅ Document API endpoints that use pets data

---

*Last Updated: October 12, 2025*
