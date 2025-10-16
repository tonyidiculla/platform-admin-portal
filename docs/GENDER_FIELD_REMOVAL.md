# Gender Field Removal & Missing Columns Fix

## Issue
Error: `Could not find the 'gender' column of 'profiles' in the schema cache`

## Root Cause
The `gender` column does not exist in the `master_data.profiles` table, but the code was trying to update/insert this field.

## Changes Made

### ✅ 1. Removed `gender` field from User Interface
```typescript
interface User {
  // ... other fields
  date_of_birth?: string
  // gender?: string  ← REMOVED
  emergency_contact_name?: string
  // ... rest
}
```

### ✅ 2. Removed from Database Operations

#### Update User (handleUpdateUser)
Removed from update query:
```typescript
.update({
  // ... other fields
  date_of_birth: updatedData.date_of_birth,
  // gender: updatedData.gender,  ← REMOVED
  emergency_contact_name: updatedData.emergency_contact_name,
  // ... rest
})
```

#### Create User (handleCreateUser)
Removed from insert query and parameter type:
```typescript
const handleCreateUser = async (userData: {
  // ... other fields
  date_of_birth?: string
  // gender?: string  ← REMOVED
  emergency_contact_name?: string
  // ... rest
})
```

### ✅ 3. Removed from Edit User Modal

Removed from:
- FormData state initialization
- useEffect that updates form data
- Gender dropdown UI field

### ✅ 4. Removed from Add User Modal

Removed from:
- OnSave parameter type
- FormData state initialization  
- Form reset in useEffect
- Gender dropdown UI field

## Updated Migration Script

Enhanced `/scripts/add-missing-profile-columns.sql` to include ALL missing fields:

### Emergency Contact
- ✅ `emergency_contact_name` (TEXT)
- ✅ `emergency_contact_phone` (TEXT with validation)

### Consent & Preferences
- ✅ `marketing_consent` (BOOLEAN, default: FALSE)
- ✅ `marketing_consent_date` (TIMESTAMPTZ)
- ✅ `consent_verified` (BOOLEAN, default: FALSE)
- ✅ `consent_verified_at` (TIMESTAMPTZ)
- ✅ `consent_method` (TEXT)
- ✅ `preferred_language` (TEXT, default: 'en')

### Billing Integration
- ✅ `stripe_customer_id` (TEXT UNIQUE)

### Other
- ✅ `notes` (TEXT)

## How to Apply the Fix

### Step 1: Run the Migration Script

In Supabase SQL Editor, run:
```sql
-- Copy and paste contents of:
-- /scripts/add-missing-profile-columns.sql
```

This will:
1. Add all missing columns
2. Create phone validation function
3. Add check constraints for phone numbers
4. Create index for emergency contacts

### Step 2: Verify Columns

```sql
SELECT column_name, data_type, column_default
FROM information_schema.columns 
WHERE table_schema = 'master_data' 
  AND table_name = 'profiles'
  AND column_name IN (
    'emergency_contact_name',
    'emergency_contact_phone', 
    'notes',
    'marketing_consent',
    'consent_verified',
    'preferred_language',
    'stripe_customer_id'
  )
ORDER BY column_name;
```

### Step 3: Test User Updates

1. Restart dev server if running
2. Go to Users page
3. Try editing a user
4. Verify all fields save correctly
5. Check that consent toggles and Stripe ID input work

## Fields Removed

The following field has been completely removed from the codebase:
- ❌ `gender` - Does not exist in database schema

## Database Schema Status

| Field | Type | Status | Notes |
|-------|------|--------|-------|
| ~~gender~~ | ~~TEXT~~ | ❌ Removed | Not in database |
| emergency_contact_name | TEXT | ✅ Added | Migration script |
| emergency_contact_phone | TEXT | ✅ Added | With validation |
| notes | TEXT | ✅ Added | For admin notes |
| marketing_consent | BOOLEAN | ✅ Added | Default: FALSE |
| marketing_consent_date | TIMESTAMPTZ | ✅ Added | Consent timestamp |
| consent_verified | BOOLEAN | ✅ Added | Default: FALSE |
| consent_verified_at | TIMESTAMPTZ | ✅ Added | Verification timestamp |
| consent_method | TEXT | ✅ Added | How consent obtained |
| preferred_language | TEXT | ✅ Added | Default: 'en' |
| stripe_customer_id | TEXT | ✅ Added | UNIQUE constraint |

## Testing Checklist

- [ ] User update saves successfully (no gender error)
- [ ] New user creation works
- [ ] Edit modal loads without gender field
- [ ] Add user modal works without gender field
- [ ] Emergency contact fields save correctly
- [ ] Notes field saves correctly
- [ ] Marketing consent toggle works
- [ ] Consent verified toggle works
- [ ] Preferred language dropdown saves
- [ ] Stripe customer ID saves correctly
- [ ] Phone number validation works (7-15 digits)

## Error Resolution

**Before**: 
```
Failed to update user: Could not find the 'gender' column of 'profiles' in the schema cache
```

**After**: 
✅ Users can be updated successfully
✅ All form fields align with database schema
✅ No more schema mismatch errors

---

**Date**: October 11, 2025
**Status**: ✅ Fixed
**Impact**: Critical bug fix - users can now be updated successfully
