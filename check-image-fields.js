// Check what image fields exist in profiles table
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

async function checkImageFields() {
  try {
    console.log('🔍 Checking available columns in master_data.profiles...')
    
    // Get Tony's profile to see all available fields
    const { data: tonyProfile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', '89af6091-a4a9-41bc-ab83-a9184da9bbe4')
      .single()
    
    if (error) {
      console.log('❌ Error fetching profile:', error.message)
      return
    }
    
    console.log('✅ Tony\'s profile data:')
    console.log('📋 Available fields:', Object.keys(tonyProfile))
    
    // Look for image-related fields
    const imageFields = Object.keys(tonyProfile).filter(key => 
      key.includes('image') || key.includes('photo') || key.includes('picture') || 
      key.includes('avatar') || key.includes('profile_pic')
    )
    
    console.log('🖼️ Image-related fields found:', imageFields)
    
    // Show the values of image-related fields
    imageFields.forEach(field => {
      console.log(`   ${field}:`, tonyProfile[field])
    })
    
    // Check if there's a specific field we should use
    if (tonyProfile.profile_image || tonyProfile.profile_image_url || tonyProfile.avatar_url) {
      console.log('✅ Found profile image field!')
    } else {
      console.log('⚠️ No profile image field found, will need to fall back to initials')
    }
    
    // Check the icon_storage field
    console.log('\n🔍 Checking icon_storage field:')
    console.log('   icon_storage:', tonyProfile.icon_storage)
    
    // Show Tony's basic info
    console.log('\n👤 Tony\'s Info:')
    console.log('   Name:', tonyProfile.first_name, tonyProfile.last_name)
    console.log('   Email:', tonyProfile.email)
    console.log('   Platform ID:', tonyProfile.user_platform_id)
    
    // Check a few other users to see if they have icon_storage
    console.log('\n🔍 Checking other users for icon_storage...')
    const { data: otherUsers, error: otherError } = await supabase
      .from('profiles')
      .select('first_name, last_name, icon_storage')
      .limit(5)
    
    if (!otherError && otherUsers) {
      otherUsers.forEach((user, index) => {
        console.log(`   User ${index + 1}: ${user.first_name} ${user.last_name} - icon_storage: ${user.icon_storage || 'null'}`)
      })
    }
    
  } catch (error) {
    console.error('❌ Error:', error)
  }
}

checkImageFields()