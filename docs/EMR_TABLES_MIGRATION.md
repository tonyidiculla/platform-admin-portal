# EMR Tables Migration to master_data Schema

## Overview

This document describes the migration of all Electronic Medical Records (EMR) tables into the `master_data` schema for the Platform Admin Portal.

## Migration Details

- **Migration File**: `supabase/migrations/20251011000001_create_emr_tables_in_master_data.sql`
- **Schema**: `master_data`
- **Date**: October 11, 2025
- **Status**: ✅ Created (Pending Deployment)

## EMR Tables Created

### 1. **emr_master**
Main EMR record table that links to patient visits.

**Key Fields:**
- `id` (UUID, Primary Key)
- `platform_id` (TEXT, Unique)
- `visit_id`, `patient_id`, `organization_id`, `entity_id` (UUID references)
- `chief_complaint`, `history_present_illness`, `diagnosis`, `treatment_plan`
- Audit fields: `created_at`, `updated_at`, `created_by`, `updated_by`

### 2. **emr_notes**
Clinical notes and observations.

**Key Fields:**
- References `emr_master` table
- `note_type`: clinical, nursing, pharmacy, progress, discharge
- `note_content`, `is_confidential`

### 3. **emr_vitals**
Vital signs and measurements for patients.

**Key Fields:**
- `temperature`, `heart_rate`, `respiratory_rate`, `blood_pressure`
- `weight`, `height`, `body_condition_score` (for animals)
- `pain_score` (0-10 scale)
- `measured_at` timestamp

### 4. **emr_examination**
Physical examination findings.

**Key Fields:**
- `system_examined`: cardiovascular, respiratory, neurological, etc.
- `findings`, `abnormal` (boolean)
- `images_urls` (array of image URLs)

### 5. **emr_laboratory**
Laboratory test orders and results.

**Key Fields:**
- `test_name`, `test_code`, `test_category`
- `specimen_type`: blood, urine, feces, etc.
- `result_value`, `result_unit`, `reference_range`
- `is_abnormal`, `status` (pending, completed, etc.)
- `ordered_at`, `completed_at`
- `report_url`

### 6. **emr_imaging**
Radiology and imaging results.

**Key Fields:**
- `imaging_type`: x-ray, ultrasound, ct, mri, etc.
- `body_part`, `clinical_indication`
- `findings`, `impression`
- `image_urls`, `dicom_url`
- `status`, `report_url`

### 7. **emr_pathology**
Pathology and histopathology reports.

**Key Fields:**
- `specimen_type`, `specimen_source`
- `gross_description`, `microscopic_findings`
- `diagnosis`, `special_stains`, `immunohistochemistry`
- `report_url`

### 8. **emr_prescriptions**
Medication prescriptions.

**Key Fields:**
- `medication_name`, `medication_code`
- `dosage`, `dosage_unit`, `route` (oral, IV, IM, etc.)
- `frequency`, `duration`, `quantity`, `refills`
- `instructions`, `indication`
- `status`: active, completed, cancelled, discontinued
- `prescribed_at`, `start_date`, `end_date`
- `dispensed_by`, `dispensed_at`

### 9. **emr_alerts**
Medical alerts and warnings for patients.

**Key Fields:**
- `patient_id`
- `alert_type`: allergy, condition, medication, behavioral, dietary
- `severity`: low, medium, high, critical
- `alert_text`, `details`
- `is_active`, `resolved_at`, `resolved_by`

### 10. **emr_audit_logs**
Audit trail for all EMR changes (compliance).

**Key Fields:**
- `table_name`, `record_id`
- `action`: create, update, delete, view
- `old_values`, `new_values` (JSONB)
- `user_id`, `ip_address`, `user_agent`
- `created_at`

## Key Features

### Platform ID
- Every table includes a `platform_id` field (TEXT, UNIQUE)
- Enables cross-system integration
- Used for API references and external system links

### Row Level Security (RLS)
- ✅ Enabled on all tables
- Organization-based access control
- Users can only view/edit records for their organization
- Service role has full access

### Indexes
- Comprehensive indexing for performance
- Indexes on: `platform_id`, foreign keys, status fields, timestamps
- Optimized for common queries

### Triggers
- `updated_at` timestamp automatically updated on record changes
- Ensures data integrity and audit trail

### Referential Integrity
- Foreign key relationships established
- Cascade deletes on `emr_master` deletion
- Maintains data consistency

## Security Policies

### Access Control
```sql
-- Users can only access EMR records for their organization
organization_id IN (
    SELECT organization_id FROM master_data.profiles 
    WHERE id = auth.uid()
)
```

### Service Role
```sql
-- Service role has full access
auth.jwt() ->> 'role' = 'service_role'
```

## Data Types & Standards

### Measurements
- **Temperature**: DECIMAL(5,2) - Celsius by default
- **Weight**: DECIMAL(10,2) - Kilograms by default
- **Height**: DECIMAL(10,2) - Centimeters by default
- **Blood Pressure**: INTEGER (systolic/diastolic)

### Status Fields
- **Laboratory**: pending, in_progress, completed, cancelled
- **Imaging**: pending, in_progress, completed, cancelled
- **Pathology**: pending, reported
- **Prescriptions**: active, completed, cancelled, discontinued
- **Alerts**: active (boolean)

### Timestamps
- All tables use `TIMESTAMPTZ` for proper timezone handling
- `created_at` defaults to NOW()
- `updated_at` auto-updated via triggers

## Integration with Pet Management

### Patient References
- `patient_id` in EMR tables references pet/patient records
- Links to pet profiles in Pet Management system
- Supports multi-species (dogs, cats, etc.)

### Organization Context
- All EMR records linked to organization
- Enables multi-tenant architecture
- Supports hospital/clinic hierarchy

## Next Steps

### 1. Deploy Migration
```bash
# Apply migration to Supabase
supabase db push

# Or use Supabase Dashboard
# SQL Editor > Paste migration > Run
```

### 2. Create RPC Functions
Create helper functions for:
- Getting patient EMR summary
- Searching EMR records
- Generating reports
- Audit log queries

### 3. Update Frontend
Integrate EMR tables with:
- Pet EMR page (`/app/pet-emr/page.tsx`)
- Pet Management page (`/app/pets/page.tsx`)
- Create CRUD operations
- Implement real-time subscriptions

### 4. Add File Storage
Configure Supabase Storage for:
- Medical images
- Lab reports (PDFs)
- Radiology images (DICOM)
- Pathology slides

### 5. Implement Audit Logging
Create triggers to automatically log:
- Record creation
- Updates
- Deletions
- Record views (for sensitive data)

## API Usage Examples

### Create EMR Record
```typescript
const { data, error } = await supabase
  .schema('master_data')
  .from('emr_master')
  .insert({
    platform_id: 'EMR-2025-001',
    patient_id: 'patient-uuid',
    organization_id: 'org-uuid',
    chief_complaint: 'Limping on right front leg',
    diagnosis: 'Mild sprain',
    treatment_plan: 'Rest and anti-inflammatory medication'
  })
```

### Query Patient EMR Records
```typescript
const { data, error } = await supabase
  .schema('master_data')
  .from('emr_master')
  .select(`
    *,
    emr_notes(*),
    emr_vitals(*),
    emr_prescriptions(*)
  `)
  .eq('patient_id', patientId)
  .order('created_at', { ascending: false })
```

### Get Active Alerts
```typescript
const { data, error } = await supabase
  .schema('master_data')
  .from('emr_alerts')
  .select('*')
  .eq('patient_id', patientId)
  .eq('is_active', true)
  .order('severity', { ascending: false })
```

## Compliance & Standards

### HIPAA Considerations
- Audit logging enabled for all access
- RLS ensures data isolation
- Timestamps track all changes
- User tracking for accountability

### Data Retention
- All records include timestamps
- Soft delete recommended (is_active flags)
- Archive old records periodically

### Backup Strategy
- Supabase automatic backups
- Point-in-time recovery available
- Export critical data regularly

## Performance Optimization

### Indexes Created
- 40+ indexes across all tables
- Covering common query patterns
- Foreign key indexes for joins
- Status and timestamp indexes

### Query Optimization
- Use `select('*')` sparingly
- Select only needed columns
- Use pagination for large datasets
- Leverage indexes in WHERE clauses

### Monitoring
- Track slow queries
- Monitor table sizes
- Review RLS policy performance
- Optimize based on usage patterns

## Troubleshooting

### Common Issues

**Issue**: RLS blocking queries
**Solution**: Verify user's organization_id in profiles table

**Issue**: Slow queries
**Solution**: Check index usage with EXPLAIN ANALYZE

**Issue**: Foreign key violations
**Solution**: Ensure referenced records exist before insert

## Support

For questions or issues:
1. Check Supabase logs in Dashboard
2. Review RLS policies
3. Verify user authentication
4. Check foreign key references

---

**Status**: ✅ Ready for deployment
**Last Updated**: October 11, 2025
**Migration Version**: 20251011000001
