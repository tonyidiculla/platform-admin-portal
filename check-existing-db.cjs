require('dotenv').config({ path: '.env.local' })
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function checkExistingStructure() {
  try {
    console.log('🔍 Checking existing database structure...')
    
    // Check if profiles table exists in public schema
    const { data: publicProfiles, error: publicError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)
    
    if (!publicError) {
      console.log('✅ Found existing public.profiles table')
      console.log('Sample data structure:', publicProfiles?.[0] ? Object.keys(publicProfiles[0]) : 'No data yet')
    } else {
      console.log('❌ No public.profiles table:', publicError.message)
    }

    // Check if master_data schema exists
    console.log('\n🔍 Checking for master_data schema...')
    try {
      const { data: masterDataProfiles, error: masterError } = await supabase
        .schema('master_data')
        .from('profiles')
        .select('*')
        .limit(1)
      
      if (!masterError) {
        console.log('✅ Found existing master_data.profiles table')
        console.log('Sample data structure:', masterDataProfiles?.[0] ? Object.keys(masterDataProfiles[0]) : 'No data yet')
      } else {
        console.log('❌ No master_data.profiles table:', masterError.message)
      }
    } catch (schemaError) {
      console.log('❌ Cannot access master_data schema:', schemaError.message)
    }

    // Test what functions are available
    console.log('\n🔍 Testing available RPC functions...')
    
    const testFunctions = [
      'get_current_user_profile',
      'search_user_profiles',
      'update_user_profile'
    ]
    
    for (const func of testFunctions) {
      try {
        const { error } = await supabase.rpc(func)
        if (error && !error.message.includes('JWT')) {
          console.log(`❌ Function ${func}:`, error.message)
        } else {
          console.log(`✅ Function ${func} exists`)
        }
      } catch (e) {
        console.log(`❌ Function ${func}: Not accessible`)
      }
    }
    
  } catch (error) {
    console.error('Error checking database structure:', error)
  }
}

checkExistingStructure()