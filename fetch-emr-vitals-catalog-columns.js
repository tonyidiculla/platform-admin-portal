import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('URL:', supabaseUrl ? '✓' : '✗')
console.log('Service Key:', supabaseServiceKey ? '✓' : '✗')

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  db: { schema: 'master_data' },
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function fetchColumns() {
  console.log('\n🔍 Fetching columns from master_data.emr_vitals_catalog...\n')
  
  // Query to get column information
  const { data, error } = await supabase.rpc('exec_sql', {
    sql: `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'master_data'
        AND table_name = 'emr_vitals_catalog'
      ORDER BY ordinal_position;
    `
  })

  if (error) {
    console.log('❌ RPC not available, trying direct query...\n')
    
    // Alternative: Try to query the table and get columns from result
    const { data: tableData, error: tableError } = await supabase
      .from('emr_vitals_catalog')
      .select('*')
      .limit(1)
    
    if (tableError) {
      console.log('❌ Error:', tableError.message)
      console.log('\nTrying PostgreSQL system tables...\n')
      
      // Last resort: use pg_catalog
      const query = `
        SELECT 
          attname as column_name,
          format_type(atttypid, atttypmod) as data_type
        FROM pg_attribute
        WHERE attrelid = 'master_data.emr_vitals_catalog'::regclass
          AND attnum > 0
          AND NOT attisdropped
        ORDER BY attnum;
      `
      
      console.log('Run this query in Supabase SQL Editor:')
      console.log(query)
    } else {
      // Get column names from the data
      if (tableData && tableData.length > 0) {
        const columns = Object.keys(tableData[0])
        console.log('✅ Columns found:\n')
        console.log('CSV List:')
        console.log(columns.join(', '))
        console.log('\nArray format:')
        console.log(JSON.stringify(columns, null, 2))
        console.log(`\nTotal columns: ${columns.length}`)
      } else {
        console.log('ℹ️  Table is empty, trying to get schema info...')
      }
    }
  } else {
    const columns = data.map(row => row.column_name)
    console.log('✅ Columns found:\n')
    console.log('CSV List:')
    console.log(columns.join(', '))
    console.log('\nArray format:')
    console.log(JSON.stringify(columns, null, 2))
    console.log(`\nTotal columns: ${columns.length}`)
  }
}

fetchColumns().catch(console.error)
