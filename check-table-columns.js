import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkTableColumns() {
  console.log('🔍 Checking actual table structure...\n')
  
  // Fetch one EMR record to see all columns
  console.log('1. Fetching sample EMR record to see columns...')
  const { data: emrRecords, error: emrError } = await supabase
    .schema('master_data')
    .from('emr_records_master')
    .select('*')
    .limit(1)
  
  if (emrError) {
    console.error('❌ Error fetching EMR records:', emrError)
    return
  }
  
  if (emrRecords && emrRecords.length > 0) {
    console.log('✅ EMR Records Master columns:')
    console.log(Object.keys(emrRecords[0]))
    console.log('\nSample record:')
    console.log(emrRecords[0])
  } else {
    console.log('⚠️  No EMR records found')
  }
  
  // Check IoT table
  console.log('\n\n2. Checking emr_records_iot table...')
  const { data: iotRecords, error: iotError } = await supabase
    .schema('master_data')
    .from('emr_records_iot')
    .select('*')
    .limit(1)
  
  if (iotError) {
    console.error('❌ Error:', iotError)
  } else if (iotRecords && iotRecords.length > 0) {
    console.log('✅ EMR Records IoT columns:')
    console.log(Object.keys(iotRecords[0]))
    console.log('\nSample record:')
    console.log(iotRecords[0])
  } else {
    console.log('⚠️  No IoT records found (table exists but empty)')
  }
}

checkTableColumns()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Fatal error:', err)
    process.exit(1)
  })
