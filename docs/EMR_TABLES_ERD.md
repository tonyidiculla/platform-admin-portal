# EMR Tables Entity Relationship Diagram

## Database Schema: master_data

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          EMR TABLES ARCHITECTURE                             │
│                         (master_data schema)                                 │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐
│   emr_master         │  ← Main EMR Record (Parent Table)
├──────────────────────┤
│ id (PK)              │
│ platform_id (UNIQUE) │
│ visit_id             │
│ patient_id           │──────────────────┐
│ organization_id      │                  │
│ entity_id            │                  │
│ chief_complaint      │                  │
│ diagnosis            │                  │
│ treatment_plan       │                  │
│ created_at           │                  │
│ updated_at           │                  │
│ created_by           │                  │
│ updated_by           │                  │
└──────────────────────┘                  │
         │                                │
         │ One-to-Many                    │
         ├────────────────────┐           │
         │                    │           │
         ▼                    ▼           │
┌──────────────────┐  ┌──────────────────┐
│   emr_notes      │  │   emr_vitals     │
├──────────────────┤  ├──────────────────┤
│ id (PK)          │  │ id (PK)          │
│ platform_id      │  │ platform_id      │
│ emr_master_id(FK)│  │ emr_master_id(FK)│
│ note_type        │  │ patient_id       │
│ note_content     │  │ temperature      │
│ is_confidential  │  │ heart_rate       │
│ created_at       │  │ respiratory_rate │
│ created_by       │  │ blood_pressure   │
└──────────────────┘  │ weight, height   │
                      │ pain_score       │
         │            │ measured_at      │
         │            └──────────────────┘
         │                    
         ▼                    ▼
┌──────────────────┐  ┌──────────────────┐
│ emr_examination  │  │ emr_laboratory   │
├──────────────────┤  ├──────────────────┤
│ id (PK)          │  │ id (PK)          │
│ platform_id      │  │ platform_id      │
│ emr_master_id(FK)│  │ emr_master_id(FK)│
│ system_examined  │  │ test_name        │
│ findings         │  │ test_category    │
│ abnormal         │  │ specimen_type    │
│ images_urls[]    │  │ result_value     │
│ created_at       │  │ is_abnormal      │
└──────────────────┘  │ status           │
                      │ report_url       │
         │            └──────────────────┘
         │                    
         ▼                    ▼
┌──────────────────┐  ┌──────────────────┐
│   emr_imaging    │  │  emr_pathology   │
├──────────────────┤  ├──────────────────┤
│ id (PK)          │  │ id (PK)          │
│ platform_id      │  │ platform_id      │
│ emr_master_id(FK)│  │ emr_master_id(FK)│
│ imaging_type     │  │ specimen_type    │
│ body_part        │  │ gross_description│
│ findings         │  │ microscopic      │
│ impression       │  │ diagnosis        │
│ image_urls[]     │  │ special_stains   │
│ dicom_url        │  │ report_url       │
│ status           │  │ status           │
└──────────────────┘  └──────────────────┘
         │                    
         ▼                    
┌──────────────────────┐
│  emr_prescriptions   │
├──────────────────────┤
│ id (PK)              │
│ platform_id          │
│ emr_master_id (FK)   │
│ medication_name      │
│ dosage, route        │
│ frequency, duration  │
│ quantity, refills    │
│ instructions         │
│ status               │
│ prescribed_at        │
│ dispensed_at         │
└──────────────────────┘


┌────────────────────────────────────────────────────────┐
│                 STANDALONE TABLES                       │
└────────────────────────────────────────────────────────┘

┌──────────────────┐              ┌──────────────────────┐
│   emr_alerts     │              │  emr_audit_logs      │
├──────────────────┤              ├──────────────────────┤
│ id (PK)          │              │ id (PK)              │
│ platform_id      │              │ platform_id          │
│ patient_id   ────┼──────────────│ table_name           │
│ alert_type       │              │ record_id            │
│ severity         │              │ action               │
│ alert_text       │              │ old_values (JSONB)   │
│ details          │              │ new_values (JSONB)   │
│ is_active        │              │ user_id              │
│ created_at       │              │ ip_address           │
│ resolved_at      │              │ created_at           │
└──────────────────┘              └──────────────────────┘
     │                                    │
     │ Links to Patient                  │ Tracks All Changes
     │                                    │
     └────────────────────────────────────┘


┌────────────────────────────────────────────────────────┐
│                 EXTERNAL REFERENCES                     │
└────────────────────────────────────────────────────────┘

patient_id  ──────►  Pets/Patients table
organization_id ───►  Organizations table
entity_id  ────────►  Entities table (hospitals/clinics)
created_by  ───────►  master_data.profiles
updated_by  ───────►  master_data.profiles
visit_id  ─────────►  Visits/Consultations table


┌────────────────────────────────────────────────────────┐
│                      KEY FEATURES                       │
└────────────────────────────────────────────────────────┘

🔒 Security:
   • RLS enabled on all tables
   • Organization-based access
   • User isolation

📊 Audit Trail:
   • created_at, updated_at timestamps
   • created_by, updated_by tracking
   • Full change history in audit logs

🔗 Relationships:
   • Parent-Child: emr_master → child tables
   • Cascade Deletes: Delete master → deletes children
   • Foreign Keys: Enforced integrity

⚡ Performance:
   • 40+ indexes
   • platform_id indexed on all
   • Status fields indexed
   • Timestamp indexes

🌐 Integration:
   • platform_id for API access
   • JSONB for flexible data
   • Arrays for multi-values
   • File URLs for documents


┌────────────────────────────────────────────────────────┐
│                    DATA FLOW                            │
└────────────────────────────────────────────────────────┘

Patient Visit
     │
     ▼
Create EMR Master ────────► emr_master record
     │                         │
     ├─────────────────────────┼───► Record Vitals
     │                         │
     ├─────────────────────────┼───► Physical Exam
     │                         │
     ├─────────────────────────┼───► Order Labs
     │                         │
     ├─────────────────────────┼───► Order Imaging
     │                         │
     ├─────────────────────────┼───► Write Prescription
     │                         │
     └─────────────────────────┼───► Clinical Notes
                               │
     All linked via emr_master_id (FK)
                               │
                               ▼
                    Changes logged to emr_audit_logs
```

## Table Relationships Summary

### Parent Table
- **emr_master**: Main EMR record

### Child Tables (FK to emr_master)
1. emr_notes
2. emr_vitals
3. emr_examination
4. emr_laboratory
5. emr_imaging
6. emr_pathology
7. emr_prescriptions

### Standalone Tables
1. **emr_alerts**: Links to patient_id (not emr_master)
2. **emr_audit_logs**: Tracks all table changes

### Cascade Behavior
- DELETE emr_master → CASCADE DELETE all child records
- UPDATE emr_master → No cascade (manual update)
- Child records cannot exist without parent

## Index Strategy

### Primary Indexes
- All tables: `id` (Primary Key)
- All tables: `platform_id` (Unique Index)

### Foreign Key Indexes
- Child tables: `emr_master_id`
- All tables: `organization_id` (where applicable)
- emr_alerts: `patient_id`

### Query Optimization Indexes
- Status fields: `status`, `is_active`
- Timestamps: `created_at`, `measured_at`, `ordered_at`
- Type fields: `note_type`, `alert_type`, `test_category`

## Access Patterns

### Common Queries
1. Get all EMR records for patient
2. Get latest vitals
3. Get active alerts
4. Get pending lab results
5. Get active prescriptions
6. View audit history

### Optimized For
- Patient-centric queries
- Time-based queries
- Status filtering
- Organization isolation
- Real-time updates

---

**Diagram Version**: 1.0
**Last Updated**: October 11, 2025
**Schema**: master_data
**Total Tables**: 10
