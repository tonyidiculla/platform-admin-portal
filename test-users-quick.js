// Quick test to check what's happening with the users data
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
  },
  db: {
    schema: 'master_data'
  }
})

async function testUsersAccess() {
  try {
    console.log('🔍 Testing direct access to master_data.profiles...')
    
    // Test 1: Count users
    console.log('\n1️⃣ Testing user count...')
    const { count, error: countError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
    
    if (countError) {
      console.log('❌ Count failed:', countError.message)
    } else {
      console.log(`✅ Total users found: ${count}`)
    }

    // Test 2: Get first 5 users
    console.log('\n2️⃣ Testing user data retrieval...')
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('user_platform_id, first_name, last_name, email, phone, is_active, created_at')
      .limit(5)
    
    if (usersError) {
      console.log('❌ Users fetch failed:', usersError.message)
      console.log('❌ Full error:', usersError)
    } else {
      console.log(`✅ Retrieved ${users.length} users:`)
      users.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.first_name} ${user.last_name} (${user.email}) - Platform ID: ${user.user_platform_id}`)
      })
    }

    // Test 3: Check schema access
    console.log('\n3️⃣ Testing schema-specific access...')
    const { data: schemaUsers, error: schemaError } = await supabase
      .schema('master_data')
      .from('profiles')
      .select('user_platform_id, first_name, last_name, email')
      .limit(3)
    
    if (schemaError) {
      console.log('❌ Schema access failed:', schemaError.message)
    } else {
      console.log(`✅ Schema access successful, got ${schemaUsers.length} users`)
    }

    // Test 4: Find specific user (the one you mentioned)
    console.log('\n4️⃣ Looking for user 89af6091-a4a9-41bc-ab83-a9184da9bbe4...')
    
    // First try user_platform_id
    const { data: platformUsers, error: platformError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_platform_id', '89af6091-a4a9-41bc-ab83-a9184da9bbe4')
    
    if (platformUsers && platformUsers.length > 0) {
      console.log(`✅ Found by user_platform_id: ${platformUsers.length} user(s)`)
      platformUsers.forEach((user, idx) => {
        console.log(`   User ${idx + 1}: ${user.first_name} ${user.last_name} (${user.email})`)
      })
    } else {
      console.log('❌ Not found by user_platform_id, trying user_id...')
      
      // Try user_id
      const { data: userIdUsers, error: userIdError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', '89af6091-a4a9-41bc-ab83-a9184da9bbe4')
      
      if (userIdUsers && userIdUsers.length > 0) {
        console.log(`✅ Found by user_id: ${userIdUsers.length} user(s)`)
        userIdUsers.forEach((user, idx) => {
          console.log(`   User ${idx + 1}:`)
          console.log('     Name:', user.first_name, user.last_name)
          console.log('     Email:', user.email)
          console.log('     Platform ID:', user.user_platform_id)
          console.log('     User ID:', user.user_id)
          console.log('     Active:', user.is_active)
        })
      } else {
        console.log('❌ User not found by either user_platform_id or user_id')
      }
    }

  } catch (error) {
    console.error('❌ General error:', error)
  }
}

testUsersAccess()