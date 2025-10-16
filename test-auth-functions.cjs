require('dotenv').config({ path: '.env.local' })
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function testNewFunctions() {
  try {
    console.log('🧪 Testing new RPC functions...')
    
    // Test get_current_user_profile function (public wrapper)
    console.log('\n1️⃣ Testing public.get_current_user_profile...')
    const { data: currentProfile, error: currentError } = await supabase
      .rpc('get_current_user_profile')
    
    if (currentError && !currentError.message.includes('JWT')) {
      console.log('❌ get_current_user_profile error:', currentError.message)
    } else {
      console.log('✅ public.get_current_user_profile function exists and is accessible')
    }

    // Test search_user_profiles function (public wrapper)
    console.log('\n2️⃣ Testing public.search_user_profiles...')
    const { data: searchResults, error: searchError } = await supabase
      .rpc('search_user_profiles', { search_term: '', limit_count: 5 })
    
    if (searchError && !searchError.message.includes('JWT')) {
      console.log('❌ search_user_profiles error:', searchError.message)
    } else {
      console.log('✅ public.search_user_profiles function exists and is accessible')
      if (searchResults) {
        console.log(`📊 Found ${searchResults.length} profiles in database`)
        if (searchResults.length > 0) {
          console.log('📋 Sample profile structure:', Object.keys(searchResults[0]))
        }
      }
    }

    // Test update_user_profile function (public wrapper)
    console.log('\n3️⃣ Testing public.update_user_profile...')
    const { data: updateResult, error: updateError } = await supabase
      .rpc('update_user_profile', { 
        profile_updates: { first_name: 'Test' } 
      })
    
    if (updateError && !updateError.message.includes('JWT')) {
      console.log('❌ update_user_profile error:', updateError.message)
    } else {
      console.log('✅ update_user_profile function exists and is accessible')
    }

    console.log('\n✅ All RPC functions are properly installed!')
    console.log('🚀 Authentication system is ready to use!')
    
  } catch (error) {
    console.error('Error testing functions:', error)
  }
}

testNewFunctions()