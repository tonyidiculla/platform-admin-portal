import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kzokffftffgdmrughkfv.supabase.co'
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o'

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)

async function fetchWithManualJoin() {
  console.log('🔍 Fetching data with manual join...\n')

  // Fetch profiles
  const { data: profiles, error: profilesError } = await supabase
    .schema('master_data')
    .from('profiles')
    .select('*')
    .limit(5)

  if (profilesError) {
    console.log('❌ Profiles error:', profilesError.message)
    return
  }

  console.log(`✅ Found ${profiles.length} profiles\n`)

  // Fetch all role assignments
  const { data: assignments, error: assignError } = await supabase
    .schema('master_data')
    .from('user_to_role_assignment')
    .select('*')

  if (assignError) {
    console.log('❌ Assignments error:', assignError.message)
    return
  }

  console.log(`✅ Found ${assignments.length} total role assignments\n`)

  // Fetch all roles
  const { data: roles, error: rolesError } = await supabase
    .schema('master_data')
    .from('platform_roles')
    .select('*')

  if (rolesError) {
    console.log('❌ Roles error:', rolesError.message)
    return
  }

  console.log(`✅ Found ${roles.length} platform roles\n`)

  // Manual join
  console.log('👥 Users with their roles:\n')
  for (const profile of profiles) {
    const userAssignments = assignments.filter(a => a.user_platform_id === profile.user_platform_id)
    const userRoles = userAssignments.map(a => {
      const role = roles.find(r => r.id === a.platform_role_id)
      return role ? role.display_name || role.role_name : 'Unknown'
    })

    console.log(`${profile.first_name} ${profile.last_name} (${profile.email})`)
    console.log(`  Platform ID: ${profile.user_platform_id}`)
    console.log(`  Roles: ${userRoles.length > 0 ? userRoles.join(', ') : 'None'}`)
    console.log()
  }
}

fetchWithManualJoin().catch(console.error)
