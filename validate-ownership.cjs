require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
);

async function validateOwnership() {
  const userAuthId = '89af6091-a4a9-41bc-ab83-a9184da9bbe4';
  
  console.log('🔍 Validating Pet Ownership for Tony\n');
  console.log('=' .repeat(60));
  
  // Step 1: Get user profile
  console.log('\n📋 Step 1: Getting user profile...');
  const { data: profile, error: profileError } = await supabase
    .schema('master_data')
    .from('profiles')
    .select('id, user_id, user_platform_id, email, first_name, last_name')
    .eq('user_id', userAuthId)
    .single();
  
  if (profileError) {
    console.error('❌ Error:', profileError.message);
    return;
  }
  
  console.log('✅ Profile found:');
  console.log('   user_id:', profile.user_id);
  console.log('   user_platform_id:', profile.user_platform_id);
  console.log('   email:', profile.email);
  console.log('   name:', profile.first_name, profile.last_name);
  
  // Step 2: Get ALL pets in database
  console.log('\n📋 Step 2: Getting ALL pets in database...');
  const { data: allPets, error: allPetsError } = await supabase
    .schema('master_data')
    .from('pets')
    .select('id, name, pet_platform_id, user_platform_id, species, breed');
  
  if (allPetsError) {
    console.error('❌ Error:', allPetsError.message);
    return;
  }
  
  console.log(`✅ Total pets in database: ${allPets.length}`);
  allPets.forEach(pet => {
    console.log(`   - ${pet.name} (${pet.pet_platform_id}) - Owner: ${pet.user_platform_id}`);
  });
  
  // Step 3: Filter pets by ownership
  console.log('\n📋 Step 3: Filtering pets owned by Tony...');
  const myPets = allPets.filter(pet => pet.user_platform_id === profile.user_platform_id);
  
  console.log(`✅ Pets owned by ${profile.user_platform_id}: ${myPets.length}`);
  if (myPets.length > 0) {
    myPets.forEach(pet => {
      console.log(`   ✓ ${pet.name} (${pet.pet_platform_id})`);
    });
  } else {
    console.log('   ❌ No pets found!');
  }
  
  // Step 4: Try querying with RLS (as authenticated user would)
  console.log('\n📋 Step 4: Testing RLS policy simulation...');
  console.log('Query: SELECT * FROM pets WHERE user_platform_id IN (');
  console.log(`        SELECT user_platform_id FROM profiles WHERE user_id = '${userAuthId}'`);
  console.log(')');
  
  const { data: rlsPets, error: rlsError } = await supabase
    .schema('master_data')
    .from('pets')
    .select('id, name, pet_platform_id, user_platform_id')
    .in('user_platform_id', [profile.user_platform_id]);
  
  if (rlsError) {
    console.error('❌ RLS simulation failed:', rlsError.message);
  } else {
    console.log(`✅ RLS would return: ${rlsPets.length} pets`);
    rlsPets.forEach(pet => {
      console.log(`   ✓ ${pet.name} (${pet.pet_platform_id})`);
    });
  }
  
  // Step 5: Check RLS policies
  console.log('\n📋 Step 5: Checking RLS policies...');
  console.log('Run this SQL to verify policies:');
  console.log(`
SELECT 
    policyname,
    cmd,
    CASE WHEN policyname LIKE '%select%' THEN '✓' ELSE '' END as select_policy,
    CASE WHEN policyname LIKE '%update%' THEN '✓' ELSE '' END as update_policy
FROM pg_policies 
WHERE schemaname = 'master_data' AND tablename = 'pets';
  `);
  
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY:');
  console.log('='.repeat(60));
  console.log(`User auth ID:        ${userAuthId}`);
  console.log(`User platform ID:    ${profile.user_platform_id}`);
  console.log(`Total pets in DB:    ${allPets.length}`);
  console.log(`Pets owned by user:  ${myPets.length}`);
  console.log(`RLS would return:    ${rlsPets ? rlsPets.length : 0}`);
  
  if (myPets.length > 0 && (!rlsPets || rlsPets.length === 0)) {
    console.log('\n🚨 PROBLEM: Pets exist but RLS is blocking them!');
  } else if (myPets.length === 0) {
    console.log('\n⚠️  No pets found with matching user_platform_id');
  } else {
    console.log('\n✅ Everything looks correct!');
  }
}

validateOwnership();
