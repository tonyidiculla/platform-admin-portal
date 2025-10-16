# Consent Fields & Location Data - Status & Clarification

## Date
January 2025

## User Requests Addressed

### 1. ❓ "Take country and language from the location_currency table?"
**Finding**: The `location_currency` table does **NOT exist** in this project's database.

**Verification**:
```bash
grep -r "location_currency" supabase/migrations/*.sql
# Result: No matches found

grep -r "CREATE TABLE.*master_data" supabase/migrations/*.sql
# Result: Only master_data.profiles exists
```

**Current State**:
- ✅ `country` field exists in `master_data.profiles` (TEXT field)
- ✅ `preferred_language` field exists in `master_data.profiles` (TEXT field)
- ❌ No `location_currency` table
- ❌ No `global_location_currency_master_l01` table in THIS project

**Solution Implemented**:
- Country: Free text input (since no reference table exists)
- Language: Dropdown with common options (en, es, fr, de, zh, ja, ar, pt, hi)

**Future Enhancement** (if needed):
If you want to create a location_currency reference table:
1. Create migration to add `master_data.location_currency` table
2. Populate with country/language/currency data
3. Update forms to use dropdowns from this table
4. Add auto-population logic (select country → auto-fill language/currency)

---

### 2. ❓ "Where are all the consent fields gone?"
**Answer**: They were removed because they don't exist in the database yet!

**Root Cause**: The fields were referenced in code but never added to the database schema.

**Fields That Don't Exist** (removed from CRUD operations):
- `marketing_consent`
- `marketing_consent_date`
- `consent_verified`
- `consent_verified_at`
- `consent_method`
- `stripe_customer_id`
- `notes`

**Solution Implemented**: **Hybrid Approach**

1. **Interface** - Added back as optional:
```typescript
interface User {
  // ... existing fields
  // Consent fields (optional - require migration to add to DB)
  marketing_consent?: boolean
  consent_verified?: boolean
  stripe_customer_id?: string
  notes?: string
  // ...
}
```

2. **Display** - Show if data exists (read-only):
```tsx
{/* Optional Fields (Read-Only - Require Migration) */}
{(user?.marketing_consent !== undefined || ...) && (
  <div className="bg-gray-50 p-4 rounded-lg">
    {/* Display existing data read-only */}
    <p className="text-xs text-amber-600">
      ⚠️ To edit these fields, run migration script
    </p>
  </div>
)}
```

3. **CRUD Operations** - **NOT included** (will fail if attempted):
- `handleUpdateUser`: Does NOT update consent fields
- `handleCreateUser`: Does NOT insert consent fields

## Current Database Schema

### master_data.profiles (ACTUAL):
```sql
CREATE TABLE master_data.profiles (
    user_id UUID PRIMARY KEY,
    platform_id TEXT UNIQUE NOT NULL,
    first_name TEXT,
    last_name TEXT,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    country TEXT DEFAULT 'United States',        -- ✅ EXISTS
    preferred_language TEXT DEFAULT 'en',        -- ✅ EXISTS
    is_active TEXT DEFAULT 'active',
    role TEXT DEFAULT 'user',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
    
    -- ❌ NO consent fields
    -- ❌ NO stripe_customer_id
    -- ❌ NO notes
);
```

## How to Add Consent Fields

### Step 1: Run Migration Script
Location: `/scripts/add-missing-profile-columns.sql`

This will add:
```sql
ALTER TABLE master_data.profiles ADD COLUMN:
- marketing_consent BOOLEAN DEFAULT FALSE
- marketing_consent_date TIMESTAMPTZ
- consent_verified BOOLEAN DEFAULT FALSE
- consent_verified_at TIMESTAMPTZ
- consent_method TEXT
- stripe_customer_id TEXT
- notes TEXT
```

### Step 2: Update CRUD Operations
After running migration, update `app/users/page.tsx`:

**handleUpdateUser** - Add to update query:
```typescript
.update({
  first_name: updatedData.first_name,
  // ... existing fields
  marketing_consent: updatedData.marketing_consent,    // ADD
  consent_verified: updatedData.consent_verified,      // ADD
  stripe_customer_id: updatedData.stripe_customer_id,  // ADD
  notes: updatedData.notes,                            // ADD
})
```

**EditUserModal formData** - Add to state:
```typescript
const [formData, setFormData] = useState({
  first_name: '',
  // ... existing fields
  marketing_consent: false,     // ADD
  consent_verified: false,      // ADD
  stripe_customer_id: '',       // ADD
  notes: '',                    // ADD
})
```

**EditUserModal Form** - Replace read-only section with editable fields:
```tsx
{/* Consent & Preferences Section */}
<div className="space-y-4">
  <h3>Consent & Preferences</h3>
  <Switch
    checked={formData.marketing_consent}
    onCheckedChange={(checked) => setFormData({...formData, marketing_consent: checked})}
  />
  {/* ... more editable fields */}
</div>
```

### Step 3: Verify
```sql
-- Check columns added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'master_data' 
  AND table_name = 'profiles'
  AND column_name IN ('marketing_consent', 'consent_verified', 'stripe_customer_id', 'notes');
```

## Current Behavior

### ✅ What Works Now
- View users with existing data
- Update: first_name, last_name, email, phone, country, preferred_language, is_active
- Create: first_name, last_name, email, phone, country, preferred_language, is_active
- Display consent fields IF they somehow exist (read-only)

### ❌ What Doesn't Work
- Cannot edit consent fields (not in database)
- Cannot create users with consent fields (not in database)
- Country/language not auto-populated from reference table (table doesn't exist)

### ⚠️ Warning Message Shown
When consent fields are detected in user data:
```
⚠️ To edit these fields, run the migration script: /scripts/add-missing-profile-columns.sql
```

## Recommendations

### Option 1: Keep Current State (Minimal)
- ✅ Works with existing database
- ✅ No migration needed
- ✅ Can add fields later when needed
- ❌ No consent tracking
- ❌ Manual country/language entry

### Option 2: Add Consent Fields (Recommended)
1. Run `/scripts/add-missing-profile-columns.sql`
2. Update CRUD operations (see Step 2 above)
3. Test update/create operations
4. ✅ Full consent tracking
5. ✅ Stripe integration ready

### Option 3: Add Location Reference Table
1. Create new migration for `master_data.location_currency`
2. Populate with country/language/currency data
3. Create hooks to fetch data
4. Update forms with dropdowns
5. Add auto-population logic
6. ✅ Consistent location data
7. ✅ No typos in country names

## Files Modified
- `/app/users/page.tsx` - Added optional consent fields, read-only display

## Files NOT Created
- `lib/hooks/useLocationData.ts` - Deleted (table doesn't exist)

---

**Status**: ✅ CLARIFIED - Consent fields added as optional/read-only. No location_currency table exists in this project.
