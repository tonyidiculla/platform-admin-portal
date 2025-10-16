require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
);

async function checkAuthUsers() {
  console.log('🔍 Checking auth.users for tony@fusionduotech.com\n');
  
  // Check if user exists in auth.users
  const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
  
  if (authError) {
    console.error('❌ Error listing auth users:', authError.message);
    return;
  }
  
  console.log('📊 Total users in auth.users:', authUsers.users.length);
  
  const tonyUser = authUsers.users.find(u => u.email === 'tony@fusionduotech.com');
  
  if (tonyUser) {
    console.log('\n✅ Found Tony in auth.users:');
    console.log('   ID:', tonyUser.id);
    console.log('   Email:', tonyUser.email);
    console.log('   Created:', tonyUser.created_at);
    console.log('   Last sign in:', tonyUser.last_sign_in_at);
  } else {
    console.log('\n❌ Tony NOT found in auth.users!');
    console.log('\nAll users in auth.users:');
    authUsers.users.forEach(u => {
      console.log(`   - ${u.email} (ID: ${u.id})`);
    });
  }
  
  // Check profiles table
  console.log('\n🔍 Checking master_data.profiles...\n');
  
  const { data: profiles, error: profileError } = await supabase
    .schema('master_data')
    .from('profiles')
    .select('*')
    .eq('email', 'tony@fusionduotech.com');
  
  if (profileError) {
    console.error('❌ Error querying profiles:', profileError.message);
    return;
  }
  
  if (profiles && profiles.length > 0) {
    console.log('✅ Found profile(s) for tony@fusionduotech.com:');
    profiles.forEach(p => {
      console.log(`   - user_id: ${p.user_id}`);
      console.log(`   - user_platform_id: ${p.user_platform_id}`);
      console.log(`   - name: ${p.first_name} ${p.last_name}`);
    });
  } else {
    console.log('❌ No profile found for tony@fusionduotech.com');
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('DIAGNOSIS:');
  console.log('='.repeat(60));
  
  if (!tonyUser && profiles && profiles.length > 0) {
    console.log('\n🚨 CRITICAL ISSUE FOUND:');
    console.log('   - Profile EXISTS in master_data.profiles');
    console.log('   - User DOES NOT EXIST in auth.users');
    console.log('\nThis means:');
    console.log('   - You cannot log in with this email');
    console.log('   - auth.uid() will be NULL');
    console.log('   - All RLS policies will fail');
    console.log('\nSOLUTION:');
    console.log('   1. Create auth.users entry for tony@fusionduotech.com');
    console.log('   2. Link it to the existing profile via user_id');
  } else if (tonyUser && profiles && profiles.length > 0) {
    if (tonyUser.id !== profiles[0].user_id) {
      console.log('\n⚠️  MISMATCH FOUND:');
      console.log(`   - auth.users.id: ${tonyUser.id}`);
      console.log(`   - profiles.user_id: ${profiles[0].user_id}`);
      console.log('\nThese IDs MUST match for RLS to work!');
    } else {
      console.log('\n✅ Everything looks correct!');
      console.log('   - User exists in auth.users');
      console.log('   - Profile exists in master_data.profiles');
      console.log('   - IDs match correctly');
    }
  }
}

checkAuthUsers();
