/**
 * Test master_data.profiles direct access
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testMasterDataProfiles() {
  console.log('Testing master_data.profiles direct access...');
  
  try {
    // Test 1: Check if master_data schema is accessible
    console.log('\n1. Testing master_data schema access:');
    try {
      const { data, error } = await supabase
        .from('master_data.profiles')
        .select('id, user_id, first_name, last_name, email')
        .limit(5);
      
      console.log('master_data.profiles access result:', { 
        hasData: !!data, 
        dataCount: data?.length,
        error: error?.message,
        errorCode: error?.code
      });
      
      if (data && data.length > 0) {
        console.log('Sample profile data:', data[0]);
      }
    } catch (e) {
      console.log('master_data.profiles access error:', e.message);
    }

    // Test 2: Try alternative schema access patterns
    console.log('\n2. Testing alternative access patterns:');
    
    // Test with schema prefix in different ways
    const patterns = [
      'master_data.profiles',
      '"master_data"."profiles"',
      'profiles'
    ];
    
    for (const pattern of patterns) {
      try {
        console.log(`Testing pattern: ${pattern}`);
        const { data, error } = await supabase
          .from(pattern)
          .select('count()', { count: 'exact' });
        
        console.log(`Pattern ${pattern} result:`, { 
          success: !error, 
          count: data,
          error: error?.message 
        });
      } catch (e) {
        console.log(`Pattern ${pattern} failed:`, e.message);
      }
    }

    // Test 3: Check available schemas
    console.log('\n3. Checking available schemas:');
    try {
      const { data, error } = await supabase
        .from('information_schema.schemata')
        .select('schema_name')
        .in('schema_name', ['public', 'master_data', 'auth']);
      
      console.log('Available schemas:', data);
    } catch (e) {
      console.log('Cannot access schema information:', e.message);
    }

    console.log('\n✅ Master data profiles test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testMasterDataProfiles();