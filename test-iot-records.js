import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function testIoTRecords() {
  console.log('🔍 Testing IoT records table...\n')
  
  // Test 1: Check if table exists and get schema
  console.log('1. Checking table structure...')
  const { data: tableInfo, error: tableError } = await supabase
    .schema('master_data')
    .from('emr_records_iot')
    .select('*')
    .limit(1)
  
  if (tableError) {
    console.error('❌ Table access error:', tableError)
  } else {
    console.log('✅ Table accessible')
    console.log('Sample record structure:', tableInfo?.[0] || 'No records yet')
  }
  
  // Test 2: Count total IoT records
  console.log('\n2. Counting total IoT records...')
  const { count, error: countError } = await supabase
    .schema('master_data')
    .from('emr_records_iot')
    .select('*', { count: 'exact', head: true })
  
  if (countError) {
    console.error('❌ Count error:', countError)
  } else {
    console.log('✅ Total IoT records:', count)
  }
  
  // Test 3: Get all IoT records
  console.log('\n3. Fetching all IoT records...')
  const { data: allRecords, error: fetchError } = await supabase
    .schema('master_data')
    .from('emr_records_iot')
    .select('*')
  
  if (fetchError) {
    console.error('❌ Fetch error:', fetchError)
  } else {
    console.log('✅ Records fetched:', allRecords?.length || 0)
    if (allRecords && allRecords.length > 0) {
      console.log('\nSample records:')
      allRecords.slice(0, 3).forEach((record, i) => {
        console.log(`  ${i + 1}.`, record)
      })
    }
  }
  
  // Test 4: Group by EMR platform ID
  console.log('\n4. Grouping by emr_platform_id...')
  if (allRecords && allRecords.length > 0) {
    const groupedCounts = {}
    allRecords.forEach(record => {
      const emrId = record.emr_platform_id
      groupedCounts[emrId] = (groupedCounts[emrId] || 0) + 1
    })
    console.log('IoT records per EMR:', groupedCounts)
  }
}

testIoTRecords()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Fatal error:', err)
    process.exit(1)
  })
