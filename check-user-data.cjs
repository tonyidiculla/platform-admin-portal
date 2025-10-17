const { createClient } = require('@supabase/supabase-js')

// Load environment variables
require('dotenv').config({ path: '.env.local' })

async function checkUserProfile() {
  console.log('Checking user profile in database...')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing environment variables')
    return
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })

  try {
    // Check if user exists in auth.users
    console.log('\n=== CHECKING AUTH.USERS ===')
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
    if (authError) {
      console.error('Error fetching auth users:', authError)
    } else {
      console.log('Auth users found:', authUsers.users.length)
      authUsers.users.forEach(user => {
        console.log(`- ${user.email} (ID: ${user.id})`)
      })
    }

    // Check profiles in master_data schema
    console.log('\n=== CHECKING MASTER_DATA.PROFILES ===')
    const { data: profiles, error: profilesError } = await supabase
      .schema('master_data')
      .from('profiles')
      .select('*')

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError)
    } else {
      console.log('Profiles found:', profiles.length)
      profiles.forEach(profile => {
        console.log(`- Email: ${profile.email}, Name: ${profile.first_name} ${profile.last_name}, Platform ID: ${profile.user_platform_id}`)
      })
    }

    // Check user_to_role_assignment
    console.log('\n=== CHECKING USER_TO_ROLE_ASSIGNMENT ===')
    const { data: roleAssignments, error: roleError } = await supabase
      .schema('master_data')
      .from('user_to_role_assignment')
      .select('*')

    if (roleError) {
      console.error('Error fetching role assignments:', roleError)
    } else {
      console.log('Role assignments found:', roleAssignments.length)
      roleAssignments.forEach(assignment => {
        console.log(`- User Platform ID: ${assignment.user_platform_id}, Role ID: ${assignment.platform_role_id}`)
      })
    }

    // Check platform_roles
    console.log('\n=== CHECKING PLATFORM_ROLES ===')
    const { data: roles, error: rolesError } = await supabase
      .schema('master_data')
      .from('platform_roles')
      .select('*')

    if (rolesError) {
      console.error('Error fetching roles:', rolesError)
    } else {
      console.log('Roles found:', roles.length)
      roles.forEach(role => {
        console.log(`- ID: ${role.id}, Name: ${role.role_name}, Display: ${role.display_name}, Level: ${role.privilege_level}`)
      })
    }

  } catch (error) {
    console.error('Exception:', error)
  }
}

checkUserProfile()