import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kzokffftffgdmrughkfv.supabase.co'
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o'

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)

async function checkStructure() {
  console.log('🔍 Checking table structure...\n')

  // Try direct table query without schema
  console.log('1️⃣ Trying profiles table...')
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('*')
    .limit(1)

  if (profilesError) {
    console.log('❌ Error:', profilesError.message)
  } else if (profiles && profiles.length > 0) {
    console.log('✅ Profiles columns:', Object.keys(profiles[0]))
  }

  console.log('\n2️⃣ Trying user_to_role_assignment table...')
  const { data: assignments, error: assignError } = await supabase
    .from('user_to_role_assignment')
    .select('*')
    .limit(1)

  if (assignError) {
    console.log('❌ Error:', assignError.message)
  } else if (assignments && assignments.length > 0) {
    console.log('✅ Assignment columns:', Object.keys(assignments[0]))
  }

  console.log('\n3️⃣ Trying join with profiles...')
  const { data: joined, error: joinError } = await supabase
    .from('profiles')
    .select(`
      user_platform_id,
      first_name,
      last_name,
      user_to_role_assignment(*)
    `)
    .limit(1)

  if (joinError) {
    console.log('❌ Error:', joinError.message)
  } else {
    console.log('✅ Joined data:', JSON.stringify(joined, null, 2))
  }

  console.log('\n4️⃣ Trying reverse join...')
  const { data: reverse, error: reverseError } = await supabase
    .from('user_to_role_assignment')
    .select(`
      *,
      profiles(first_name, last_name),
      platform_roles(role_name, display_name)
    `)
    .limit(3)

  if (reverseError) {
    console.log('❌ Error:', reverseError.message)
  } else {
    console.log('✅ Reverse joined data:')
    console.log(JSON.stringify(reverse, null, 2))
  }
}

checkStructure().catch(console.error)
