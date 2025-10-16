// Check what role tables and relationships exist
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jmdqjbhkobdofnnlnhzl.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseServiceKey) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY not found in environment')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function checkRoleTables() {
  try {
    console.log('🔍 Checking role-related tables in master_data schema...')
    
    // Check for role assignments table 
    console.log('\n1️⃣ Checking user_to_role_assignment table...')
    const { data: roleAssignments, error: roleError } = await supabase
      .from('user_to_role_assignment')
      .select('*')
      .limit(5)
    
    if (roleError) {
      console.log('❌ user_to_role_assignment table access failed:', roleError.message)
    } else {
    
    if (roleError) {
      console.log('❌ role_assignments table access failed:', roleError.message)
    } else {
      console.log(`✅ Found ${roleAssignments.length} role assignments:`)
      roleAssignments.forEach((assignment, idx) => {
        console.log(`   ${idx + 1}. User Platform ID: ${assignment.user_platform_id}, Role ID: ${assignment.platform_role_id}, Active: ${assignment.is_active}`)
      })
    }

    // Check for platform_roles table
    console.log('\n2️⃣ Checking platform_roles table...')
    const { data: platformRoles, error: platformRoleError } = await supabase
      .from('platform_roles')
      .select('*')
      .limit(10)
    
    if (platformRoleError) {
      console.log('❌ platform_roles table access failed:', platformRoleError.message)
    } else {
      console.log(`✅ Found ${platformRoles.length} platform roles:`)
      platformRoles.forEach((role, idx) => {
        console.log(`   ${idx + 1}. ${role.role_name} (${role.display_name}) - Privilege Level: ${role.privilege_level}`)
      })
    }

    // Check Tony's specific role assignments
    console.log('\n3️⃣ Checking Tony\'s role assignments...')
    const { data: tonyRoles, error: tonyRoleError } = await supabase
      .from('user_to_role_assignment')
      .select(`
        *,
        platform_role:platform_roles(*)
      `)
      .eq('user_platform_id', 'H00000001')
      .eq('is_active', true)
    
    if (tonyRoleError) {
      console.log('❌ Tony\'s roles fetch failed:', tonyRoleError.message)
    } else if (tonyRoles && tonyRoles.length > 0) {
      console.log(`✅ Tony has ${tonyRoles.length} active role(s):`)
      tonyRoles.forEach((assignment, idx) => {
        console.log(`   ${idx + 1}. Role: ${assignment.platform_role?.display_name} (${assignment.platform_role?.role_name})`)
        console.log(`      Privilege Level: ${assignment.platform_role?.privilege_level}`)
        console.log(`      Active: ${assignment.is_active}`)
      })
    } else {
      console.log('❌ No active roles found for Tony (H00000001)')
    }

    // Check if we need to use user_id instead
    console.log('\n4️⃣ Checking with Tony\'s user_id...')
    const { data: tonyRolesByUserId, error: tonyRolesByUserIdError } = await supabase
      .from('user_to_role_assignment')
      .select(`
        *,
        platform_role:platform_roles(*)
      `)
      .eq('user_id', '89af6091-a4a9-41bc-ab83-a9184da9bbe4')
      .eq('is_active', true)
    
    if (!tonyRolesByUserIdError && tonyRolesByUserId && tonyRolesByUserId.length > 0) {
      console.log(`✅ Found roles using user_id: ${tonyRolesByUserId.length} role(s)`)
      tonyRolesByUserId.forEach((assignment, idx) => {
        console.log(`   ${idx + 1}. Role: ${assignment.platform_role?.display_name}`)
      })
    } else {
      console.log('❌ No roles found using user_id either')
    }

  } catch (error) {
    console.error('❌ General error:', error)
  }
}

checkRoleTables()