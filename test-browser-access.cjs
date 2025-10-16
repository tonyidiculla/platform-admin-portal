require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !anonKey) {
  console.error('❌ Missing environment variables');
  process.exit(1);
}

// Create client exactly like browser does
const supabase = createClient(supabaseUrl, anonKey);

async function testBrowserAccess() {
  console.log('🧪 SIMULATING BROWSER ACCESS TO PETS TABLE\n');
  console.log('='.repeat(80));

  try {
    // 1. Sign in as Tony
    console.log('\n1️⃣  SIGNING IN AS TONY');
    console.log('-'.repeat(80));
    
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'tony@fusionduotech.com',
      password: process.env.TONY_PASSWORD || 'password123' // Update with actual password
    });

    if (authError) {
      console.log('❌ Login failed:', authError.message);
      console.log('\n💡 Update TONY_PASSWORD in .env file or pass it as argument');
      console.log('   Then run: TONY_PASSWORD=yourpassword node test-browser-access.cjs');
      return;
    }

    console.log('✅ Logged in successfully');
    console.log('   User ID:', authData.user.id);

    // 2. Try to SELECT pets (with schema)
    console.log('\n2️⃣  TRYING TO SELECT PETS (with .schema())');
    console.log('-'.repeat(80));
    
    const { data: petsWithSchema, error: selectError1 } = await supabase
      .schema('master_data')
      .from('pets')
      .select('*')
      .limit(1);

    if (selectError1) {
      console.log('❌ SELECT with schema failed:', selectError1.message);
      console.log('   Code:', selectError1.code);
      console.log('   Details:', selectError1.details);
    } else {
      console.log('✅ SELECT with schema worked:', petsWithSchema?.length || 0, 'pets');
      if (petsWithSchema && petsWithSchema.length > 0) {
        console.log('   Pet:', petsWithSchema[0].name, '-', petsWithSchema[0].pet_platform_id);
      }
    }

    // 3. Try to UPDATE a pet
    if (petsWithSchema && petsWithSchema.length > 0) {
      const testPet = petsWithSchema[0];
      
      console.log('\n3️⃣  TRYING TO UPDATE PET');
      console.log('-'.repeat(80));
      console.log('   Pet ID:', testPet.id);
      console.log('   Pet Name:', testPet.name);

      const testUpdate = {
        notes: testPet.notes || 'Test update at ' + new Date().toISOString()
      };

      const { data: updateData, error: updateError } = await supabase
        .schema('master_data')
        .from('pets')
        .update(testUpdate)
        .eq('id', testPet.id)
        .select()
        .single();

      if (updateError) {
        console.log('❌ UPDATE failed:', updateError.message);
        console.log('   Code:', updateError.code);
        console.log('   Details:', updateError.details);
        console.log('   Hint:', updateError.hint);
        
        console.log('\n🔍 DIAGNOSIS:');
        if (updateError.code === '42501') {
          console.log('   ERROR CODE 42501 = Permission Denied');
          console.log('   This means one of:');
          console.log('   1. No GRANT UPDATE on master_data.pets to authenticated');
          console.log('   2. No UPDATE RLS policy exists');
          console.log('   3. UPDATE RLS policy condition returns false');
          console.log('   4. No USAGE grant on master_data schema');
        }
      } else {
        console.log('✅ UPDATE succeeded!');
        console.log('   Updated pet:', updateData.name);
      }
    }

    // 4. Check user's profile and pet ownership
    console.log('\n4️⃣  CHECKING USER PROFILE AND OWNERSHIP');
    console.log('-'.repeat(80));

    const { data: profile, error: profileError } = await supabase
      .schema('master_data')
      .from('profiles')
      .select('user_id, user_platform_id, email')
      .eq('user_id', authData.user.id)
      .single();

    if (profileError) {
      console.log('❌ Cannot read profile:', profileError.message);
    } else {
      console.log('✅ Profile found:');
      console.log('   Email:', profile.email);
      console.log('   User Platform ID:', profile.user_platform_id);
      console.log('   User ID:', profile.user_id);

      // Check if pet ownership matches
      if (petsWithSchema && petsWithSchema.length > 0) {
        const matches = petsWithSchema[0].user_platform_id === profile.user_platform_id;
        console.log(`   Pet ownership: ${matches ? '✅ MATCHES' : '❌ MISMATCH'}`);
        console.log(`   Pet user_platform_id: ${petsWithSchema[0].user_platform_id}`);
        console.log(`   Profile user_platform_id: ${profile.user_platform_id}`);
      }
    }

    // 5. Sign out
    console.log('\n5️⃣  SIGNING OUT');
    console.log('-'.repeat(80));
    await supabase.auth.signOut();
    console.log('✅ Signed out');

  } catch (err) {
    console.error('\n❌ Unexpected error:', err.message);
    console.error('Stack:', err.stack);
  }

  console.log('\n' + '='.repeat(80));
  console.log('🎯 TEST COMPLETE');
  console.log('='.repeat(80));
}

testBrowserAccess();
