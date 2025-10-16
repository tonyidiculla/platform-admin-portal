import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kzokffftffgdmrughkfv.supabase.co'
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o'

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)

async function checkRoleMappings() {
  console.log('🔍 Checking role mappings...\n')

  // Get all users from profiles
  const { data: profiles, error: profilesError } = await supabase
    .schema('master_data')
    .from('profiles')
    .select('user_platform_id, first_name, last_name, email')
    .limit(10)

  if (profilesError) {
    console.error('❌ Error fetching profiles:', profilesError)
    return
  }

  console.log(`📋 Found ${profiles.length} users\n`)

  // Get all role assignments
  const { data: assignments, error: assignmentsError } = await supabase
    .schema('master_data')
    .from('user_to_role_assignment')
    .select(`
      *,
      platform_roles(*)
    `)

  if (assignmentsError) {
    console.error('❌ Error fetching assignments:', assignmentsError)
    return
  }

  console.log(`🎭 Found ${assignments.length} role assignments\n`)

  // Match users with their roles
  for (const profile of profiles) {
    const userRoles = assignments.filter(a => a.user_platform_id === profile.user_platform_id)
    console.log(`\n👤 ${profile.first_name} ${profile.last_name} (${profile.email})`)
    console.log(`   Platform ID: ${profile.user_platform_id}`)
    console.log(`   Roles: ${userRoles.length}`)
    
    if (userRoles.length > 0) {
      userRoles.forEach(role => {
        console.log(`   - ${role.platform_roles?.role_name || 'Unknown'} (${role.platform_roles?.display_name || 'N/A'})`)
      })
    } else {
      console.log('   - No roles assigned')
    }
  }

  console.log('\n\n📊 Summary:')
  console.log(`Total users: ${profiles.length}`)
  console.log(`Total role assignments: ${assignments.length}`)
  console.log(`Users with roles: ${profiles.filter(p => assignments.some(a => a.user_platform_id === p.user_platform_id)).length}`)
}

checkRoleMappings().catch(console.error)
