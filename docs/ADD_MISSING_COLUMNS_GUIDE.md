# Add Missing Profile Columns - Action Required

## Summary

Three columns need to be added to the `master_data.profiles` table:
1. `emergency_contact_name` (TEXT)
2. `emergency_contact_phone` (TEXT with validation)
3. `notes` (TEXT)

Additionally, phone number validation has been enhanced to properly handle international phone numbers according to the E.164 standard.

## Files Created

### 1. Migration Script
**Location**: `/scripts/add-missing-profile-columns.sql`

This script will:
- ✅ Add the three missing columns to `master_data.profiles`
- ✅ Create a phone validation function (`master_data.validate_phone_number`)
- ✅ Add check constraints for both `phone` and `emergency_contact_phone` columns
- ✅ Create an index for better query performance
- ✅ Handle existing columns gracefully (won't fail if already exist)

### 2. Enhanced Phone Validation
**Location**: `/app/users/page.tsx` (already updated)

Updated functions:
- `formatPhoneNumber()` - Formats phone numbers for display
- `validatePhoneNumber()` - Validates phone numbers (7-15 digits per E.164)
- `normalizePhoneNumber()` - Normalizes phone numbers for storage

### 3. Documentation
**Location**: `/docs/PHONE_VALIDATION_RULES.md`

Comprehensive documentation covering:
- E.164 international phone number standard
- Country-specific examples and digit counts
- Validation rules (frontend and backend)
- Input handling and auto-formatting
- Error messages and examples
- Testing checklist

## How to Apply the Changes

### Step 1: Run the Migration Script

Open Supabase SQL Editor and run the migration:

```sql
-- Copy and paste the contents of:
-- /scripts/add-missing-profile-columns.sql
```

**Or** via command line:

```bash
# If you have psql access to your Supabase database
psql -h db.your-project.supabase.co -U postgres -d postgres -f scripts/add-missing-profile-columns.sql
```

### Step 2: Verify the Changes

Run this query in Supabase SQL Editor to verify:

```sql
-- Check if columns were added
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'master_data' 
    AND table_name = 'profiles'
    AND column_name IN ('emergency_contact_name', 'emergency_contact_phone', 'notes')
ORDER BY column_name;

-- Test the phone validation function
SELECT 
    master_data.validate_phone_number('+15551234567') as valid_us,
    master_data.validate_phone_number('+442071234567') as valid_uk,
    master_data.validate_phone_number('+919876543210') as valid_india,
    master_data.validate_phone_number('12345') as invalid_short,
    master_data.validate_phone_number('+12345678901234567') as invalid_long;
```

Expected result: `true`, `true`, `true`, `false`, `false`

### Step 3: Test the UI

1. Restart your dev server (if running):
   ```bash
   npm run dev
   ```

2. Go to Users page

3. Test adding/editing users with:
   - Emergency contact name
   - Emergency contact phone (try different formats)
   - Notes field

4. Test phone number validation:
   - ✅ `5551234567` → Should auto-format to `+1 555-123-4567`
   - ✅ `+44 20 7123 4567` → Should accept and normalize
   - ✅ `+91 98765 43210` → Should accept (India)
   - ❌ `12345` → Should show validation error (too short)
   - ❌ `123456789012345678` → Should show error (too long)

## Phone Number Validation Rules

### Length Requirements (E.164 Standard)
- **Minimum**: 7 digits (including country code)
- **Maximum**: 15 digits (including country code)

### Common Examples
| Country | Format | Total Digits |
|---------|--------|--------------|
| US/Canada | +1 555-123-4567 | 11 |
| UK | +44 20 7123 4567 | 12 |
| India | +91 98765 43210 | 12 |
| China | +86 138 0000 0000 | 13 |
| Germany | +49 30 12345678 | 12-13 |

### Auto-Formatting
- **Input**: `5551234567` (10 digits, no country code)
- **Assumption**: US/Canada (+1)
- **Stored**: `+15551234567`
- **Display**: `+1 555-123-4567`

## What Changed in the Code

### Database Layer
1. Added three new columns with proper data types
2. Created validation function for international phone numbers
3. Added check constraints to enforce validation at database level
4. Added index for better query performance

### Frontend Layer
1. Enhanced `validatePhoneNumber()` to accept 7-15 digits
2. Updated `formatPhoneNumber()` to handle various input formats
3. Improved `normalizePhoneNumber()` for storage
4. Maintained backward compatibility with existing US/Canada numbers

## Rollback Plan

If you need to rollback the changes:

```sql
-- Remove check constraints
ALTER TABLE master_data.profiles 
DROP CONSTRAINT IF EXISTS profiles_phone_format_check;

ALTER TABLE master_data.profiles 
DROP CONSTRAINT IF EXISTS profiles_emergency_phone_format_check;

-- Remove columns (CAUTION: This will delete data!)
ALTER TABLE master_data.profiles 
DROP COLUMN IF EXISTS emergency_contact_name;

ALTER TABLE master_data.profiles 
DROP COLUMN IF EXISTS emergency_contact_phone;

ALTER TABLE master_data.profiles 
DROP COLUMN IF EXISTS notes;

-- Remove validation function
DROP FUNCTION IF EXISTS master_data.validate_phone_number(TEXT);

-- Remove index
DROP INDEX IF EXISTS master_data.idx_profiles_emergency_contact;
```

## Support

For questions or issues:
1. Check `/docs/PHONE_VALIDATION_RULES.md` for detailed documentation
2. Review the migration script: `/scripts/add-missing-profile-columns.sql`
3. Test with the examples provided above

---

**Created**: October 11, 2025
**Status**: Ready to Deploy
**Impact**: Low (adds new optional columns)
