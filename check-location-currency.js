/**
 * Check if location_currency table exists in the database
 */

import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function checkLocationCurrencyTable() {
  console.log('🔍 Checking for location_currency table...\n')

  // Try master_data.location_currency
  try {
    console.log('1️⃣ Trying master_data.location_currency...')
    const { data, error } = await supabase
      .schema('master_data')
      .from('location_currency')
      .select('*')
      .limit(5)
    
    if (!error) {
      console.log('✅ Found master_data.location_currency!')
      console.log(`📊 Sample data (${data?.length || 0} rows):`)
      console.log(data)
      return { schema: 'master_data', table: 'location_currency', data }
    } else {
      console.log('❌ Not found:', error.message)
    }
  } catch (err) {
    console.log('❌ Error:', err.message)
  }

  // Try public.location_currency
  try {
    console.log('\n2️⃣ Trying public.location_currency...')
    const { data, error } = await supabase
      .from('location_currency')
      .select('*')
      .limit(5)
    
    if (!error) {
      console.log('✅ Found public.location_currency!')
      console.log(`📊 Sample data (${data?.length || 0} rows):`)
      console.log(data)
      return { schema: 'public', table: 'location_currency', data }
    } else {
      console.log('❌ Not found:', error.message)
    }
  } catch (err) {
    console.log('❌ Error:', err.message)
  }

  // Try global_location_currency_master_l01 (from types.ts)
  try {
    console.log('\n3️⃣ Trying master_data.global_location_currency_master_l01...')
    const { data, error } = await supabase
      .schema('master_data')
      .from('global_location_currency_master_l01')
      .select('*')
      .limit(5)
    
    if (!error) {
      console.log('✅ Found master_data.global_location_currency_master_l01!')
      console.log(`📊 Sample data (${data?.length || 0} rows):`)
      console.log(JSON.stringify(data, null, 2))
      
      // Show column names
      if (data && data.length > 0) {
        console.log('\n📋 Columns available:')
        Object.keys(data[0]).forEach(col => {
          console.log(`  • ${col}`)
        })
      }
      return { schema: 'master_data', table: 'global_location_currency_master_l01', data }
    } else {
      console.log('❌ Not found:', error.message)
    }
  } catch (err) {
    console.log('❌ Error:', err.message)
  }

  console.log('\n❌ RESULT: No location_currency table found in any schema')
  return null
}

checkLocationCurrencyTable()
  .then(result => {
    if (result) {
      console.log(`\n✅ SUCCESS: Found table at ${result.schema}.${result.table}`)
    } else {
      console.log('\n⚠️ No location/currency reference table exists')
      console.log('\n💡 Recommendation:')
      console.log('   If you need country/language/currency data:')
      console.log('   1. Create a master data table with this information')
      console.log('   2. Or use a hardcoded list in the frontend')
      console.log('   3. Or integrate with an external API')
    }
  })
  .catch(err => {
    console.error('❌ Fatal error:', err)
    process.exit(1)
  })
