require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
);

async function checkUser() {
  const userId = '89af6091-a4a9-41bc-ab83-a9184da9bbe4';
  console.log('👤 Authenticated User ID:', userId);
  console.log('');
  
  const { data: profiles, error } = await supabase
    .schema('master_data')
    .from('profiles')
    .select('id, user_id, user_platform_id, email, first_name, last_name')
    .eq('user_id', userId);
  
  const profile = profiles && profiles[0];
  
  if (error) {
    console.error('❌ Error:', error.message);
    return;
  }
  
  if (!profile) {
    console.log('❌ No profile found for this user');
    return;
  }
  
  console.log('✅ User Profile:');
  console.log('   Auth ID:', profile.id);
  console.log('   user_platform_id:', profile.user_platform_id);
  console.log('   Email:', profile.email);
  console.log('   Name:', profile.first_name, profile.last_name);
  console.log('');
  
  const { data: pets } = await supabase
    .schema('master_data')
    .from('pets')
    .select('name')
    .eq('user_platform_id', profile.user_platform_id);
  
  console.log('🐾 Pets owned by this user:', pets ? pets.length : 0);
  if (pets && pets.length > 0) {
    pets.forEach(p => console.log('   -', p.name));
  }
}

checkUser();
