# EMR Tables Quick Reference

## All EMR Tables in master_data Schema

| Table Name | Purpose | Key Relations |
|------------|---------|---------------|
| `emr_master` | Main EMR record | References: visits, patients, organizations |
| `emr_notes` | Clinical notes | Parent: `emr_master` |
| `emr_vitals` | Vital signs | Parent: `emr_master` |
| `emr_examination` | Physical exam findings | Parent: `emr_master` |
| `emr_laboratory` | Lab test results | Parent: `emr_master` |
| `emr_imaging` | Radiology results | Parent: `emr_master` |
| `emr_pathology` | Pathology reports | Parent: `emr_master` |
| `emr_prescriptions` | Medication records | Parent: `emr_master` |
| `emr_alerts` | Patient alerts | References: patients |
| `emr_audit_logs` | Change tracking | References: any table |

## Table Structure Summary

### master_data.emr_master
```
- id (UUID, PK)
- platform_id (TEXT, UNIQUE)
- patient_id (UUID)
- organization_id (UUID)
- chief_complaint, diagnosis, treatment_plan
```

### master_data.emr_notes
```
- id (UUID, PK)
- emr_master_id (FK)
- note_type, note_content
- is_confidential
```

### master_data.emr_vitals
```
- id (UUID, PK)
- emr_master_id (FK)
- temperature, heart_rate, respiratory_rate
- blood_pressure, weight, height
- pain_score, body_condition_score
```

### master_data.emr_examination
```
- id (UUID, PK)
- emr_master_id (FK)
- system_examined, findings
- abnormal, images_urls[]
```

### master_data.emr_laboratory
```
- id (UUID, PK)
- emr_master_id (FK)
- test_name, test_category
- result_value, reference_range
- status, report_url
```

### master_data.emr_imaging
```
- id (UUID, PK)
- emr_master_id (FK)
- imaging_type, body_part
- findings, impression
- image_urls[], dicom_url
```

### master_data.emr_pathology
```
- id (UUID, PK)
- emr_master_id (FK)
- specimen_type
- gross_description, microscopic_findings
- diagnosis
```

### master_data.emr_prescriptions
```
- id (UUID, PK)
- emr_master_id (FK)
- medication_name, dosage, route
- frequency, duration, quantity
- status, prescribed_at
```

### master_data.emr_alerts
```
- id (UUID, PK)
- patient_id (FK)
- alert_type, severity
- alert_text, is_active
```

### master_data.emr_audit_logs
```
- id (UUID, PK)
- table_name, record_id
- action, old_values, new_values
- user_id, ip_address
```

## Common Query Patterns

### Get Full EMR for Patient
```sql
SELECT 
  em.*,
  en.note_content as latest_note,
  ev.temperature, ev.heart_rate,
  ep.medication_name
FROM master_data.emr_master em
LEFT JOIN master_data.emr_notes en ON en.emr_master_id = em.id
LEFT JOIN master_data.emr_vitals ev ON ev.emr_master_id = em.id
LEFT JOIN master_data.emr_prescriptions ep ON ep.emr_master_id = em.id
WHERE em.patient_id = 'patient-uuid'
ORDER BY em.created_at DESC;
```

### Get Active Alerts
```sql
SELECT * FROM master_data.emr_alerts
WHERE patient_id = 'patient-uuid'
  AND is_active = true
ORDER BY severity DESC;
```

### Get Pending Lab Results
```sql
SELECT * FROM master_data.emr_laboratory
WHERE emr_master_id = 'emr-uuid'
  AND status IN ('pending', 'in_progress')
ORDER BY ordered_at DESC;
```

## Migration Status

✅ **Created**: Migration file ready
📋 **File**: `supabase/migrations/20251011000001_create_emr_tables_in_master_data.sql`
⏳ **Pending**: Deployment to Supabase

## Deployment Command

```bash
# Using Supabase CLI
supabase db push

# Or via Supabase Dashboard
# SQL Editor > Copy migration content > Run
```

---
**Quick Reference Version**: 1.0
**Last Updated**: October 11, 2025
