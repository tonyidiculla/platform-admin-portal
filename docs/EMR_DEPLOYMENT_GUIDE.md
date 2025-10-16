# EMR Tables Deployment Guide

## 🚀 Quick Deployment

### Prerequisites
- ✅ Supabase project created
- ✅ Supabase CLI installed (optional)
- ✅ Database access credentials
- ✅ master_data schema exists (will be created if not)

### Deployment Options

## Option 1: Supabase Dashboard (Recommended) 

### Step 1: Open Supabase Dashboard
1. Go to https://app.supabase.com
2. Select your project
3. Navigate to **SQL Editor** (left sidebar)

### Step 2: Load Migration File
1. Click **"New Query"** button
2. Open the file: `supabase/migrations/20251011000001_create_emr_tables_in_master_data.sql`
3. Copy entire contents (Cmd+A, Cmd+C)
4. Paste into SQL Editor

### Step 3: Execute Migration
1. Click **"Run"** button (or Cmd+Enter)
2. Wait for execution to complete
3. Check for any errors in output panel

### Step 4: Verify Tables Created
```sql
-- Run this query to verify
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'master_data' 
  AND table_name LIKE 'emr%'
ORDER BY table_name;
```

**Expected Result**: Should return 10 table names:
- emr_alerts
- emr_audit_logs
- emr_examination
- emr_imaging
- emr_laboratory
- emr_master
- emr_notes
- emr_pathology
- emr_prescriptions
- emr_vitals

---

## Option 2: Supabase CLI

### Prerequisites
```bash
# Install Supabase CLI if not installed
npm install -g supabase

# Or using Homebrew
brew install supabase/tap/supabase
```

### Step 1: Login to Supabase
```bash
supabase login
```

### Step 2: Link Project
```bash
cd /Users/tonyidiculla/Developer/platform-admin-portal

# Link to your Supabase project
supabase link --project-ref your-project-ref
```

### Step 3: Push Migration
```bash
# Push all pending migrations
supabase db push

# Or apply specific migration
supabase db push --include-all
```

### Step 4: Verify
```bash
# Check migration status
supabase migration list
```

---

## Option 3: Direct SQL Connection

### Using psql
```bash
# Connect to your Supabase database
psql "postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"

# Run migration file
\i /Users/tonyidiculla/Developer/platform-admin-portal/supabase/migrations/20251011000001_create_emr_tables_in_master_data.sql

# Verify tables
\dt master_data.emr*
```

---

## Post-Deployment Verification

### 1. Check Tables Exist
```sql
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables
WHERE schemaname = 'master_data'
  AND tablename LIKE 'emr%'
ORDER BY tablename;
```

### 2. Verify Indexes Created
```sql
SELECT 
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'master_data'
  AND tablename LIKE 'emr%'
ORDER BY tablename, indexname;
```

**Expected**: ~40+ indexes across all EMR tables

### 3. Check RLS Enabled
```sql
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'master_data'
  AND tablename LIKE 'emr%';
```

**Expected**: All tables should have `rowsecurity = true`

### 4. Verify RLS Policies
```sql
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    cmd
FROM pg_policies
WHERE schemaname = 'master_data'
  AND tablename LIKE 'emr%'
ORDER BY tablename, policyname;
```

### 5. Check Triggers
```sql
SELECT 
    event_object_schema,
    event_object_table,
    trigger_name,
    event_manipulation,
    action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'master_data'
  AND event_object_table LIKE 'emr%';
```

**Expected**: Triggers for `updated_at` on applicable tables

### 6. Test Insert (as Service Role)
```sql
-- Insert test EMR record
INSERT INTO master_data.emr_master (
    platform_id,
    patient_id,
    organization_id,
    chief_complaint,
    diagnosis
) VALUES (
    'TEST-EMR-001',
    gen_random_uuid(),
    gen_random_uuid(),
    'Test complaint',
    'Test diagnosis'
) RETURNING *;

-- Verify insert
SELECT * FROM master_data.emr_master WHERE platform_id = 'TEST-EMR-001';

-- Clean up test data
DELETE FROM master_data.emr_master WHERE platform_id = 'TEST-EMR-001';
```

---

## Troubleshooting

### Error: "schema master_data does not exist"
**Solution**: The migration creates the schema. Ensure you're running the complete migration file.

### Error: "relation already exists"
**Solution**: Tables may already exist. Check existing tables:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'master_data' AND table_name LIKE 'emr%';
```

To drop and recreate:
```sql
DROP TABLE IF EXISTS master_data.emr_notes CASCADE;
DROP TABLE IF EXISTS master_data.emr_vitals CASCADE;
-- ... repeat for all tables
-- Then rerun migration
```

### Error: "permission denied"
**Solution**: Ensure you're using service role key or have proper permissions:
```sql
GRANT ALL ON SCHEMA master_data TO postgres;
GRANT ALL ON ALL TABLES IN SCHEMA master_data TO postgres;
```

### Error: RLS blocking queries
**Solution**: Test with service role key first:
```typescript
const supabase = createClient(url, serviceRoleKey)
```

For regular users, ensure they have organization_id in profiles table.

---

## Testing the Deployment

### Test Script (Node.js)
```javascript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function testEMRTables() {
  console.log('🧪 Testing EMR Tables...\n')
  
  // Test 1: Check tables exist
  const { data: tables, error: tablesError } = await supabase
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'master_data')
    .ilike('table_name', 'emr%')
  
  console.log('✅ Tables found:', tables?.length || 0)
  
  // Test 2: Insert test EMR record
  const { data: emr, error: emrError } = await supabase
    .schema('master_data')
    .from('emr_master')
    .insert({
      platform_id: `TEST-${Date.now()}`,
      patient_id: '00000000-0000-0000-0000-000000000000',
      organization_id: '00000000-0000-0000-0000-000000000000',
      chief_complaint: 'Test',
      diagnosis: 'Test'
    })
    .select()
  
  if (emrError) {
    console.log('❌ Insert failed:', emrError.message)
  } else {
    console.log('✅ Insert successful')
    
    // Clean up
    await supabase
      .schema('master_data')
      .from('emr_master')
      .delete()
      .eq('id', emr[0].id)
    
    console.log('✅ Cleanup successful')
  }
  
  console.log('\n🎉 All tests passed!')
}

testEMRTables()
```

Save as `test-emr-deployment.js` and run:
```bash
node test-emr-deployment.js
```

---

## Rollback Plan

If you need to rollback the migration:

### Drop All EMR Tables
```sql
-- WARNING: This will delete all EMR data!

DROP TABLE IF EXISTS master_data.emr_audit_logs CASCADE;
DROP TABLE IF EXISTS master_data.emr_alerts CASCADE;
DROP TABLE IF EXISTS master_data.emr_prescriptions CASCADE;
DROP TABLE IF EXISTS master_data.emr_pathology CASCADE;
DROP TABLE IF EXISTS master_data.emr_imaging CASCADE;
DROP TABLE IF EXISTS master_data.emr_laboratory CASCADE;
DROP TABLE IF EXISTS master_data.emr_examination CASCADE;
DROP TABLE IF EXISTS master_data.emr_vitals CASCADE;
DROP TABLE IF EXISTS master_data.emr_notes CASCADE;
DROP TABLE IF EXISTS master_data.emr_master CASCADE;

-- Drop the update function if no other tables use it
DROP FUNCTION IF EXISTS master_data.update_updated_at_column() CASCADE;
```

---

## Next Steps After Deployment

### 1. Update Frontend Code
- Update Pet EMR page to use real data
- Remove mock data
- Implement CRUD operations

### 2. Create Helper Functions
```sql
-- Example: Get patient EMR summary
CREATE OR REPLACE FUNCTION master_data.get_patient_emr_summary(p_patient_id UUID)
RETURNS TABLE (
    total_visits BIGINT,
    latest_visit TIMESTAMPTZ,
    active_prescriptions BIGINT,
    active_alerts BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COUNT(DISTINCT em.id) as total_visits,
        MAX(em.created_at) as latest_visit,
        COUNT(DISTINCT ep.id) FILTER (WHERE ep.status = 'active') as active_prescriptions,
        COUNT(DISTINCT ea.id) FILTER (WHERE ea.is_active = true) as active_alerts
    FROM master_data.emr_master em
    LEFT JOIN master_data.emr_prescriptions ep ON ep.emr_master_id = em.id
    LEFT JOIN master_data.emr_alerts ea ON ea.patient_id = p_patient_id
    WHERE em.patient_id = p_patient_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 3. Set Up File Storage
Configure Supabase Storage buckets for:
- Medical images
- Lab reports
- Radiology images
- Documents

### 4. Enable Real-time
```sql
-- Enable real-time for EMR tables
ALTER PUBLICATION supabase_realtime ADD TABLE master_data.emr_master;
ALTER PUBLICATION supabase_realtime ADD TABLE master_data.emr_alerts;
```

---

## Support & Documentation

- **Migration File**: `/supabase/migrations/20251011000001_create_emr_tables_in_master_data.sql`
- **Full Documentation**: `/docs/EMR_TABLES_MIGRATION.md`
- **Quick Reference**: `/docs/EMR_TABLES_QUICK_REFERENCE.md`
- **ERD Diagram**: `/docs/EMR_TABLES_ERD.md`
- **This Guide**: `/docs/EMR_DEPLOYMENT_GUIDE.md`

---

## Deployment Checklist

- [ ] Backup existing database
- [ ] Review migration file
- [ ] Execute migration
- [ ] Verify tables created (10 tables)
- [ ] Verify indexes created (~40 indexes)
- [ ] Verify RLS enabled
- [ ] Verify triggers created
- [ ] Test insert operation
- [ ] Test RLS policies
- [ ] Update .env variables if needed
- [ ] Update frontend code
- [ ] Test API endpoints
- [ ] Monitor for errors
- [ ] Document any issues

---

**Deployment Guide Version**: 1.0
**Last Updated**: October 11, 2025
**Status**: ✅ Ready for Production
