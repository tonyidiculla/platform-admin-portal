/**
 * Discover all columns in master_data.profiles table
 * This will tell us exactly what fields exist in the database
 */

import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables')
  console.error('Need: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function discoverColumns() {
  console.log('🔍 Discovering columns in master_data.profiles table...\n')

  try {
    // Query PostgreSQL information_schema to get all columns
    const { data: columns, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT 
          column_name,
          data_type,
          is_nullable,
          column_default,
          character_maximum_length
        FROM information_schema.columns
        WHERE table_schema = 'master_data'
          AND table_name = 'profiles'
        ORDER BY ordinal_position;
      `
    })

    if (error) {
      // If RPC doesn't exist, try direct query
      console.log('⚠️ RPC method failed, trying direct query...')
      
      const { data: directData, error: directError } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type, is_nullable, column_default')
        .eq('table_schema', 'master_data')
        .eq('table_name', 'profiles')
      
      if (directError) {
        throw directError
      }
      
      console.log('📋 Columns in master_data.profiles:\n')
      directData?.forEach(col => {
        console.log(`  • ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULLABLE' : 'NOT NULL'}`)
      })
      
      return directData
    }

    console.log('📋 Columns in master_data.profiles:\n')
    columns?.forEach(col => {
      const nullable = col.is_nullable === 'YES' ? '?' : ''
      const length = col.character_maximum_length ? `(${col.character_maximum_length})` : ''
      console.log(`  • ${col.column_name}${nullable}: ${col.data_type}${length}`)
    })

    return columns
  } catch (err) {
    console.error('❌ Error:', err.message)
    
    // Fallback: Try to fetch a single record and examine its keys
    console.log('\n🔄 Trying fallback method: fetching actual data...\n')
    
    const { data: profiles, error: profileError } = await supabase
      .schema('master_data')
      .from('profiles')
      .select('*')
      .limit(1)
    
    if (profileError) {
      throw profileError
    }
    
    if (profiles && profiles.length > 0) {
      const profile = profiles[0]
      const columns = Object.keys(profile)
      
      console.log('📋 Columns found in actual profile data:\n')
      columns.forEach(col => {
        const value = profile[col]
        const type = value === null ? 'null' : typeof value
        console.log(`  • ${col}: ${type} = ${JSON.stringify(value)}`)
      })
      
      return columns.map(col => ({ column_name: col, data_type: typeof profile[col] }))
    }
  }
}

async function discoverRoleAssignmentColumns() {
  console.log('\n🔍 Discovering columns in master_data.user_to_role_assignment table...\n')

  try {
    const { data: profiles, error } = await supabase
      .schema('master_data')
      .from('user_to_role_assignment')
      .select('*')
      .limit(1)
    
    if (error) {
      throw error
    }
    
    if (profiles && profiles.length > 0) {
      const profile = profiles[0]
      const columns = Object.keys(profile)
      
      console.log('📋 Columns in user_to_role_assignment:\n')
      columns.forEach(col => {
        const value = profile[col]
        const type = value === null ? 'null' : typeof value
        console.log(`  • ${col}: ${type}`)
      })
      
      return columns
    } else {
      console.log('⚠️ No role assignments found in database')
      return []
    }
  } catch (err) {
    console.error('❌ Error:', err.message)
    return []
  }
}

async function discoverPlatformRoleColumns() {
  console.log('\n🔍 Discovering columns in master_data.platform_role table...\n')

  try {
    const { data: roles, error } = await supabase
      .schema('master_data')
      .from('platform_role')
      .select('*')
      .limit(1)
    
    if (error) {
      throw error
    }
    
    if (roles && roles.length > 0) {
      const role = roles[0]
      const columns = Object.keys(role)
      
      console.log('📋 Columns in platform_role:\n')
      columns.forEach(col => {
        const value = role[col]
        const type = value === null ? 'null' : typeof value
        console.log(`  • ${col}: ${type}`)
      })
      
      return columns
    } else {
      console.log('⚠️ No platform roles found in database')
      return []
    }
  } catch (err) {
    console.error('❌ Error:', err.message)
    return []
  }
}

async function generateTypeScriptInterface(profileColumns, roleColumns, platformRoleColumns) {
  console.log('\n📝 Generated TypeScript Interface:\n')
  console.log('```typescript')
  console.log('interface User {')
  
  profileColumns?.forEach(col => {
    const optional = col.is_nullable === 'YES' || col.column_default !== null ? '?' : ''
    let tsType = 'any'
    
    if (col.data_type) {
      if (col.data_type.includes('character') || col.data_type === 'text' || col.data_type === 'uuid') {
        tsType = 'string'
      } else if (col.data_type === 'boolean') {
        tsType = 'boolean'
      } else if (col.data_type.includes('int') || col.data_type === 'numeric') {
        tsType = 'number'
      } else if (col.data_type.includes('timestamp')) {
        tsType = 'string'
      } else if (col.data_type === 'jsonb' || col.data_type === 'json') {
        tsType = 'any'
      }
    }
    
    console.log(`  ${col.column_name}${optional}: ${tsType}`)
  })
  
  console.log('  // Role data (joined)')
  console.log('  role?: string')
  console.log('  role_assignments?: any[]')
  console.log('}')
  console.log('```')
}

// Run discovery
discoverColumns()
  .then(profileColumns => {
    return Promise.all([
      profileColumns,
      discoverRoleAssignmentColumns(),
      discoverPlatformRoleColumns()
    ])
  })
  .then(([profileColumns, roleColumns, platformRoleColumns]) => {
    generateTypeScriptInterface(profileColumns, roleColumns, platformRoleColumns)
    console.log('\n✅ Discovery complete!')
  })
  .catch(err => {
    console.error('❌ Fatal error:', err)
    process.exit(1)
  })
