import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkEmrPlatformIds() {
  console.log('🔍 Checking EMR Platform IDs...\n')
  
  // Fetch EMR records and show their IDs
  console.log('1. Fetching EMR records...')
  const { data: emrRecords, error: emrError } = await supabase
    .schema('master_data')
    .from('emr_records_master')
    .select('id, emr_platform_id, emr_asset_code, pet_platform_id, created_at')
    .limit(10)
  
  if (emrError) {
    console.error('❌ Error fetching EMR records:', emrError)
    return
  }
  
  console.log(`✅ Found ${emrRecords?.length || 0} EMR records\n`)
  
  if (emrRecords && emrRecords.length > 0) {
    console.log('Sample EMR records:')
    emrRecords.forEach((record, i) => {
      console.log(`\n${i + 1}. EMR Record:`)
      console.log(`   id: ${record.id}`)
      console.log(`   emr_platform_id: ${record.emr_platform_id}`)
      console.log(`   emr_asset_code: ${record.emr_asset_code}`)
      console.log(`   pet_platform_id: ${record.pet_platform_id}`)
      console.log(`   created_at: ${record.created_at}`)
    })
    
    // Now check IoT records table structure
    console.log('\n\n2. Checking emr_records_iot table structure...')
    const { data: iotSample, error: iotError } = await supabase
      .schema('master_data')
      .from('emr_records_iot')
      .select('*')
      .limit(1)
    
    if (iotError) {
      console.error('❌ Error:', iotError)
    } else {
      console.log('IoT table columns:', iotSample?.[0] ? Object.keys(iotSample[0]) : 'No records to show structure')
    }
  }
}

checkEmrPlatformIds()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Fatal error:', err)
    process.exit(1)
  })
