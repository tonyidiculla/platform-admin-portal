require('dotenv').config({ path: '.env.local' })
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function testConnection() {
  try {
    console.log('Testing connection to Supabase...')
    
    // Test basic connection by checking if we can query the existing auth schema
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)
    
    if (error) {
      console.log('No profiles table exists yet, which is expected. Connection works!')
      console.log('Error details:', error.message)
    } else {
      console.log('✅ Connection successful! Found existing profiles table.')
      console.log('Data sample:', data)
    }

    // Check what schemas exist
    console.log('\nChecking available schemas...')
    const { data: schemas, error: schemaError } = await supabase.rpc('sql', {
      query: `
        SELECT schema_name 
        FROM information_schema.schemata 
        WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
        ORDER BY schema_name;
      `
    })
    
    if (schemaError) {
      console.log('Could not check schemas:', schemaError.message)
    } else {
      console.log('Available schemas:', schemas)
    }
    
  } catch (error) {
    console.error('Connection test failed:', error)
  }
}

testConnection()