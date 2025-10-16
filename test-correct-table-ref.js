/**
 * Test the correct master_data.profiles table reference
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testCorrectTableReference() {
  console.log('Testing correct master_data.profiles table reference...');
  
  try {
    // Test the correct format: "master_data"."profiles"
    console.log('\nTesting: "master_data"."profiles"');
    const { data, error } = await supabase
      .from('"master_data"."profiles"')
      .select('id, user_id, first_name, last_name, email')
      .limit(5);
    
    console.log('Result:', { 
      hasData: !!data, 
      dataCount: data?.length,
      error: error?.message,
      errorCode: error?.code
    });
    
    if (data && data.length > 0) {
      console.log('Sample profile data:', {
        id: data[0].id,
        user_id: data[0].user_id,
        first_name: data[0].first_name,
        email: data[0].email
      });
    }

    console.log('\n✅ Table reference test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testCorrectTableReference();