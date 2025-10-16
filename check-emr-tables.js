import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('URL:', supabaseUrl ? '✓' : '✗')
console.log('Key:', supabaseServiceKey ? '✓' : '✗')

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  db: { schema: 'public' }
})

async function checkEMRTables() {
  console.log('\n🔍 Searching for EMR tables...\n')
  
  // Check global schema
  const { data: globalTables, error: globalError } = await supabase
    .schema('global')
    .from('pg_tables')
    .select('*')
    .ilike('tablename', 'emr%')
  
  console.log('Global schema EMR tables:', globalError ? globalError.message : globalTables)
  
  // Check master_data schema  
  const { data: masterTables, error: masterError } = await supabase
    .schema('master_data')
    .from('pg_tables')
    .select('*')
    .ilike('tablename', 'emr%')
    
  console.log('Master_data schema EMR tables:', masterError ? masterError.message : masterTables)
}

checkEMRTables().catch(console.error)
