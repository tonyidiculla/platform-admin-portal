/**
 * Test the cleaned up ProfileService without mock data
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testCleanProfileService() {
  console.log('Testing ProfileService without mock data...');
  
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

    // Test 2: Check if we need to authenticate first
    console.log('\n2. Testing authentication status:');
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    console.log('Auth status:', { 
      hasUser: !!user, 
      userEmail: user?.email,
      authError: authError?.message 
    });

    // Test 3: Try with different table reference formats
    console.log('\n3. Testing different table reference formats:');
    
    const formats = [
      'master_data.profiles',
      '"master_data"."profiles"',
      'master_data."profiles"',
      '"master_data".profiles'
    ];
    
    for (const format of formats) {
      try {
        console.log(`Testing format: ${format}`);
        const { data, error } = await supabase
          .from(format)
          .select('count()', { count: 'exact' });
        
        console.log(`Result:`, { 
          success: !error, 
          count: data,
          error: error?.message 
        });
        
        if (!error) {
          console.log(`✅ SUCCESS with format: ${format}`);
          break;
        }
      } catch (e) {
        console.log(`Failed:`, e.message);
      }
    }

    console.log('\n✅ ProfileService test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testCleanProfileService();