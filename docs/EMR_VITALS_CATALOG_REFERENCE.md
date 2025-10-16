# EMR Vitals Catalog - Complete Reference

## Table: `master_data.emr_vitals_catalog`

### Column List (CSV Format)
```
id, emr_master_id, vital_type, heart_rate, respiratory_rate, temperature, weight, systolic_bp, diastolic_bp, oxygen_saturation, pain_score, body_condition_score, hydration_status, capillary_refill_time, mucous_membrane_color, pulse_quality, additional_measurements, monitoring_equipment, position_during_measurement, stress_level, environmental_temp, notes, is_baseline, is_critical, alert_triggered, created_at, updated_at
```

### Column List (Array Format)
```typescript
const emrVitalsCatalogColumns = [
  'id',
  'emr_master_id',
  'vital_type',
  'heart_rate',
  'respiratory_rate',
  'temperature',
  'weight',
  'systolic_bp',
  'diastolic_bp',
  'oxygen_saturation',
  'pain_score',
  'body_condition_score',
  'hydration_status',
  'capillary_refill_time',
  'mucous_membrane_color',
  'pulse_quality',
  'additional_measurements',
  'monitoring_equipment',
  'position_during_measurement',
  'stress_level',
  'environmental_temp',
  'notes',
  'is_baseline',
  'is_critical',
  'alert_triggered',
  'created_at',
  'updated_at'
];
```

## Column Details

### Primary Key & Foreign Keys
- **`id`** - Primary key (UUID or BigInt)
- **`emr_master_id`** - Foreign key to `emr_master.id`

### Vital Type
- **`vital_type`** - Type of vital signs measurement (e.g., 'routine', 'pre-surgery', 'post-op', 'emergency')

### Core Vital Signs
- **`heart_rate`** - Heart rate in beats per minute (BPM)
- **`respiratory_rate`** - Respiratory rate in breaths per minute
- **`temperature`** - Body temperature (typically in Celsius or Fahrenheit)
- **`weight`** - Patient weight (kg or lbs)

### Blood Pressure
- **`systolic_bp`** - Systolic blood pressure (mmHg)
- **`diastolic_bp`** - Diastolic blood pressure (mmHg)

### Additional Vital Measurements
- **`oxygen_saturation`** - SpO2 percentage (%)
- **`pain_score`** - Pain assessment score (typically 0-10 scale)
- **`body_condition_score`** - BCS for veterinary assessment (typically 1-9 scale)

### Physical Assessment
- **`hydration_status`** - Hydration level (e.g., 'normal', 'mild dehydration', 'severe dehydration')
- **`capillary_refill_time`** - CRT in seconds (normal <2 seconds)
- **`mucous_membrane_color`** - Color assessment (e.g., 'pink', 'pale', 'cyanotic', 'icteric')
- **`pulse_quality`** - Pulse strength assessment (e.g., 'strong', 'weak', 'bounding', 'thready')

### Contextual Data
- **`additional_measurements`** - JSONB field for additional vital parameters
- **`monitoring_equipment`** - Equipment used for measurements
- **`position_during_measurement`** - Patient position (e.g., 'standing', 'lateral', 'sternal')
- **`stress_level`** - Patient stress assessment (e.g., 'calm', 'mild', 'moderate', 'severe')
- **`environmental_temp`** - Ambient temperature during measurement

### Documentation
- **`notes`** - Additional notes or observations

### Flags & Alerts
- **`is_baseline`** - Boolean flag indicating if this is a baseline measurement
- **`is_critical`** - Boolean flag for critical/abnormal values
- **`alert_triggered`** - Boolean flag if automated alerts were triggered

### Timestamps
- **`created_at`** - Record creation timestamp
- **`updated_at`** - Record last update timestamp

---

## Usage Examples

### 1. Fetch All Vitals for a Specific EMR
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('*')
  .eq('emr_master_id', emrMasterId)
  .order('created_at', { ascending: false });
```

### 2. Fetch Latest Vital Signs
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('*')
  .eq('emr_master_id', emrMasterId)
  .order('created_at', { ascending: false })
  .limit(1)
  .single();
```

### 3. Get Critical Vitals Only
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('*')
  .eq('emr_master_id', emrMasterId)
  .eq('is_critical', true)
  .order('created_at', { ascending: false });
```

### 4. Get Baseline Measurements
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('*')
  .eq('emr_master_id', emrMasterId)
  .eq('is_baseline', true);
```

### 5. Get Vitals with Specific Type
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('*')
  .eq('emr_master_id', emrMasterId)
  .eq('vital_type', 'pre-surgery')
  .order('created_at', { ascending: false });
```

### 6. Insert New Vital Signs
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .insert({
    emr_master_id: emrMasterId,
    vital_type: 'routine',
    heart_rate: 120,
    respiratory_rate: 24,
    temperature: 38.5,
    weight: 25.5,
    systolic_bp: 120,
    diastolic_bp: 80,
    oxygen_saturation: 98,
    pain_score: 2,
    body_condition_score: 5,
    hydration_status: 'normal',
    capillary_refill_time: 1.5,
    mucous_membrane_color: 'pink',
    pulse_quality: 'strong',
    position_during_measurement: 'standing',
    stress_level: 'calm',
    environmental_temp: 22.0,
    is_baseline: false,
    is_critical: false,
    alert_triggered: false
  })
  .select()
  .single();
```

### 7. Update Existing Vitals
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .update({
    heart_rate: 125,
    is_critical: true,
    alert_triggered: true,
    notes: 'Elevated heart rate detected'
  })
  .eq('id', vitalRecordId)
  .select()
  .single();
```

### 8. Get Vitals History for Trending
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('created_at, heart_rate, temperature, weight')
  .eq('emr_master_id', emrMasterId)
  .order('created_at', { ascending: true });

// Process for charting
const chartData = data?.map(v => ({
  timestamp: v.created_at,
  heartRate: v.heart_rate,
  temperature: v.temperature,
  weight: v.weight
}));
```

### 9. Get Vitals with Alert Triggers
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('*, emr_master(patient_id, visit_id)')
  .eq('alert_triggered', true)
  .order('created_at', { ascending: false });
```

### 10. Select Specific Columns Only
```typescript
const { data, error } = await supabase
  .from('emr_vitals_catalog')
  .select('heart_rate, respiratory_rate, temperature, oxygen_saturation, created_at')
  .eq('emr_master_id', emrMasterId)
  .order('created_at', { ascending: false })
  .limit(10);
```

---

## TypeScript Interface

```typescript
export interface EMRVitalsCatalog {
  id: string;
  emr_master_id: string;
  vital_type?: string;
  heart_rate?: number;
  respiratory_rate?: number;
  temperature?: number;
  weight?: number;
  systolic_bp?: number;
  diastolic_bp?: number;
  oxygen_saturation?: number;
  pain_score?: number;
  body_condition_score?: number;
  hydration_status?: string;
  capillary_refill_time?: number;
  mucous_membrane_color?: string;
  pulse_quality?: string;
  additional_measurements?: Record<string, any>;
  monitoring_equipment?: string;
  position_during_measurement?: string;
  stress_level?: string;
  environmental_temp?: number;
  notes?: string;
  is_baseline: boolean;
  is_critical: boolean;
  alert_triggered: boolean;
  created_at: string;
  updated_at: string;
}
```

---

## Normal Ranges (Veterinary - Dogs)

### Vital Sign Reference Values

| Vital Sign | Normal Range | Unit | Critical Low | Critical High |
|------------|--------------|------|--------------|---------------|
| Heart Rate | 60-140 | BPM | <60 | >180 |
| Respiratory Rate | 10-35 | breaths/min | <8 | >40 |
| Temperature | 38.0-39.2 | °C | <37.0 | >40.0 |
| Temperature | 100.4-102.6 | °F | <98.6 | >104.0 |
| Systolic BP | 110-140 | mmHg | <90 | >160 |
| Diastolic BP | 60-90 | mmHg | <50 | >100 |
| Oxygen Saturation | >95 | % | <90 | - |
| Capillary Refill | <2 | seconds | - | >3 |
| Body Condition Score | 4-5 | 1-9 scale | <3 | >7 |

### Color Coding for UI
- **Green** (Normal): Values within normal range
- **Yellow** (Caution): Values slightly outside normal range
- **Orange** (Warning): Values significantly outside normal range
- **Red** (Critical): Values in critical range

---

## Integration with Pet EMR Page

### Update `/app/pet-emr/page.tsx`

Replace mock vitals data with real queries:

```typescript
// Fetch real vitals data
const fetchVitalsData = async (emrMasterId: string) => {
  const { data, error } = await supabase
    .from('emr_vitals_catalog')
    .select('*')
    .eq('emr_master_id', emrMasterId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  
  if (error) {
    console.error('Error fetching vitals:', error);
    return null;
  }
  
  return data;
};
```

### Display Vitals in UI Component

```tsx
const VitalsDisplay = ({ vitals }: { vitals: EMRVitalsCatalog }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    <VitalCard 
      label="Heart Rate" 
      value={vitals.heart_rate} 
      unit="BPM"
      normalRange="60-140"
      isNormal={vitals.heart_rate >= 60 && vitals.heart_rate <= 140}
    />
    <VitalCard 
      label="Temperature" 
      value={vitals.temperature} 
      unit="°C"
      normalRange="38.0-39.2"
      isNormal={vitals.temperature >= 38.0 && vitals.temperature <= 39.2}
    />
    <VitalCard 
      label="Resp. Rate" 
      value={vitals.respiratory_rate} 
      unit="breaths/min"
      normalRange="10-35"
      isNormal={vitals.respiratory_rate >= 10 && vitals.respiratory_rate <= 35}
    />
    <VitalCard 
      label="SpO2" 
      value={vitals.oxygen_saturation} 
      unit="%"
      normalRange=">95"
      isNormal={vitals.oxygen_saturation >= 95}
    />
  </div>
);
```

---

## Next Steps

1. ✅ **Columns Retrieved** - Complete list obtained
2. 🔄 **Create TypeScript Types** - Add interface to `/types/emr.ts`
3. 🔄 **Update Pet EMR Page** - Replace mock data with real queries
4. 🔄 **Create Vitals Input Form** - Build UI for entering vital signs
5. 🔄 **Implement Vitals History Chart** - Trend visualization
6. 🔄 **Add Alert System** - Automated alerts for critical values
7. 🔄 **Create RLS Policies** - Ensure proper data access control

---

## Related Tables

- **`emr_master`** - Parent table (one-to-many relationship)
- **`emr_alerts`** - Automated alerts based on critical vitals
- **`emr_audit_logs`** - Audit trail for vitals modifications

---

*Document generated: October 12, 2025*
