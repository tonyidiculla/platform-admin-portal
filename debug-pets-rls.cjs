require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
);

async function debugRLS() {
  const userId = '89af6091-a4a9-41bc-ab83-a9184da9bbe4';
  
  console.log('🔍 Debugging RLS for pets table...\n');
  console.log('User ID:', userId);
  
  // Get user profile
  const { data: profile, error: profileError } = await supabase
    .schema('master_data')
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (profileError) {
    console.error('❌ Profile error:', profileError);
    return;
  }
  
  console.log('\n👤 User Profile:');
  console.log('   user_platform_id:', profile.user_platform_id);
  console.log('   email:', profile.email);
  console.log('   name:', profile.first_name, profile.last_name);
  
  // Get user's pets
  const { data: pets, error: petsError } = await supabase
    .schema('master_data')
    .from('pets')
    .select('*')
    .eq('user_platform_id', profile.user_platform_id);
  
  if (petsError) {
    console.error('❌ Pets error:', petsError);
    return;
  }
  
  console.log('\n🐾 User\'s Pets:', pets.length);
  pets.forEach(pet => {
    console.log(`   - ${pet.name} (${pet.pet_platform_id}) - user_platform_id: ${pet.user_platform_id}`);
  });
  
  console.log('\n📋 RLS Policies: Check in Supabase Dashboard');
  
  console.log('\n🧪 Testing UPDATE with service role...');
  
  if (pets.length > 0) {
    const testPet = pets[0];
    console.log(`   Testing pet: ${testPet.name} (ID: ${testPet.id})`);
    
    // Try update with service role (should work)
    const { data: updateData, error: updateError } = await supabase
      .schema('master_data')
      .from('pets')
      .update({ weight: testPet.weight }) // Update with same value
      .eq('id', testPet.id)
      .select()
      .single();
    
    if (updateError) {
      console.error('   ❌ Service role update failed:', updateError.message);
    } else {
      console.log('   ✅ Service role update successful');
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('DIAGNOSIS:');
  console.log('='.repeat(60));
  console.log('\nThe authenticated role (browser client) is failing because:');
  console.log('1. RLS policies check: profiles.user_id = auth.uid()');
  console.log('2. AND: profiles.user_platform_id = pets.user_platform_id');
  console.log('\nFor UPDATE to work, BOTH the USING and WITH CHECK clauses must pass.');
  console.log('\nPossible issues:');
  console.log('- The authenticated user session might not match the user_id');
  console.log('- The WITH CHECK clause is failing (checking the NEW values)');
  console.log('- The update is trying to change user_platform_id (immutable field)');
}

debugRLS();
