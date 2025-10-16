/**
 * Test ProfileService now that master_data schema is exposed
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testExposedSchema() {
  console.log('Testing master_data schema access (now exposed)...');
  
  try {
    // Test 1: Direct access to master_data.profiles
    console.log('\n1. Testing direct access to master_data.profiles:');
    const { data, error } = await supabase
      .from('master_data.profiles')
      .select('id, user_id, first_name, last_name, email')
      .limit(5);
    
    console.log('Direct access result:', { 
      hasData: !!data, 
      dataCount: data?.length,
      error: error?.message,
      errorCode: error?.code
    });

    if (data && data.length > 0) {
      console.log('Sample profile:', {
        id: data[0].id,
        user_id: data[0].user_id,
        first_name: data[0].first_name,
        email: data[0].email
      });
    }

    // Test 2: Test authentication context
    console.log('\n2. Testing with authentication context:');
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    console.log('Auth status:', { 
      hasUser: !!user, 
      userEmail: user?.email,
      authError: authError?.message 
    });

    // Test 3: Try to simulate ProfileService.getCurrentProfile()
    if (user) {
      console.log('\n3. Testing ProfileService.getCurrentProfile() simulation:');
      const { data: profileData, error: profileError } = await supabase
        .from('master_data.profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      console.log('Profile fetch result:', {
        hasProfile: !!profileData,
        error: profileError?.message,
        errorCode: profileError?.code
      });

      if (profileData) {
        console.log('User profile found:', {
          id: profileData.id,
          first_name: profileData.first_name,
          last_name: profileData.last_name,
          email: profileData.email
        });
      }
    }

    // Test 4: Check table structure
    console.log('\n4. Testing table structure:');
    const { data: structureData, error: structureError } = await supabase
      .from('master_data.profiles')
      .select('*')
      .limit(1);
    
    if (structureData && structureData[0]) {
      console.log('Table columns:', Object.keys(structureData[0]));
    }

    console.log('\n✅ Exposed schema test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testExposedSchema();