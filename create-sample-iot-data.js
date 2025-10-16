import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function createSampleIoTData() {
  console.log('🔧 Creating sample IoT data...\n')
  
  // First, get some existing EMR records to link IoT data to
  console.log('1. Fetching existing EMR records...')
  const { data: emrRecords, error: fetchError } = await supabase
    .schema('master_data')
    .from('emr_records_master')
    .select('emr_platform_id, pet_platform_id')
    .limit(5)
  
  if (fetchError) {
    console.error('❌ Error fetching EMR records:', fetchError)
    return
  }
  
  if (!emrRecords || emrRecords.length === 0) {
    console.log('⚠️  No EMR records found. Please create some EMR records first.')
    return
  }
  
  console.log(`✅ Found ${emrRecords.length} EMR records`)
  console.log('EMR IDs:', emrRecords.map(r => r.emr_platform_id))
  
  // Create sample IoT records for each EMR record
  console.log('\n2. Creating IoT records...')
  
  const iotRecordsToInsert = []
  
  emrRecords.forEach((emr, index) => {
    // Create 1-3 IoT records per EMR record
    const numRecords = Math.floor(Math.random() * 3) + 1
    
    for (let i = 0; i < numRecords; i++) {
      const iotRecord = {
        emr_platform_id: emr.emr_platform_id,
        pet_platform_id: emr.pet_platform_id,
        device_type: ['Heart Rate Monitor', 'Temperature Sensor', 'Activity Tracker', 'GPS Collar'][Math.floor(Math.random() * 4)],
        device_id: `IOT_${Date.now()}_${index}_${i}`,
        reading_type: ['heart_rate', 'temperature', 'activity', 'location'][Math.floor(Math.random() * 4)],
        reading_value: (Math.random() * 100).toFixed(2),
        unit: ['bpm', '°F', 'steps', 'coordinates'][Math.floor(Math.random() * 4)],
        timestamp: new Date().toISOString(),
        is_active: true
      }
      
      iotRecordsToInsert.push(iotRecord)
    }
  })
  
  console.log(`Prepared ${iotRecordsToInsert.length} IoT records to insert`)
  
  // Insert the IoT records
  const { data: insertedRecords, error: insertError } = await supabase
    .schema('master_data')
    .from('emr_records_iot')
    .insert(iotRecordsToInsert)
    .select()
  
  if (insertError) {
    console.error('❌ Error inserting IoT records:', insertError)
    return
  }
  
  console.log('✅ Successfully created', insertedRecords?.length || iotRecordsToInsert.length, 'IoT records')
  
  // Show summary by EMR
  console.log('\n3. IoT records summary by EMR:')
  const summary = {}
  iotRecordsToInsert.forEach(record => {
    summary[record.emr_platform_id] = (summary[record.emr_platform_id] || 0) + 1
  })
  
  Object.entries(summary).forEach(([emrId, count]) => {
    console.log(`  ${emrId}: ${count} IoT record(s)`)
  })
  
  console.log('\n✨ Sample IoT data created successfully!')
  console.log('🔄 Refresh your pets page to see the IoT counts.')
}

createSampleIoTData()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Fatal error:', err)
    process.exit(1)
  })
