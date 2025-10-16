/**
 * Test all possible ways to access master_data.profiles now that schema is exposed
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testAllAccessMethods() {
  console.log('Testing all possible access methods for master_data.profiles...');
  
  // Array of different table reference formats to try
  const tableFormats = [
    'master_data.profiles',
    '"master_data"."profiles"', 
    'master_data."profiles"',
    '"master_data".profiles',
    'profiles' // Maybe it's in public schema with different name
  ];

  console.log('\n1. Testing different table reference formats:');
  
  for (const format of tableFormats) {
    try {
      console.log(`\nTrying format: ${format}`);
      const { data, error } = await supabase
        .from(format)
        .select('count()', { count: 'exact' })
        .limit(1);
      
      if (!error) {
        console.log(`✅ SUCCESS with format: ${format}`);
        
        // Try to get actual data
        const { data: actualData, error: dataError } = await supabase
          .from(format)
          .select('id, user_id, first_name, last_name, email')
          .limit(3);
        
        if (!dataError && actualData) {
          console.log(`  Found ${actualData.length} records`);
          if (actualData.length > 0) {
            console.log(`  Sample columns: ${Object.keys(actualData[0]).join(', ')}`);
          }
        }
      } else {
        console.log(`❌ Failed: ${error.message}`);
      }
    } catch (e) {
      console.log(`❌ Error: ${e.message}`);
    }
  }

  // Test if PostgREST configuration is cached and needs refresh
  console.log('\n2. Testing PostgREST cache refresh:');
  try {
    // Make a simple request to trigger any cache refresh
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_schema, table_name')
      .eq('table_schema', 'master_data')
      .limit(5);
    
    if (data) {
      console.log('✅ Found tables in master_data schema:', data);
    } else {
      console.log('❌ Cannot access information_schema or no master_data tables found');
    }
  } catch (e) {
    console.log('Cannot access information_schema');
  }

  // Check if the URL needs to be updated or if there's a different endpoint
  console.log('\n3. Testing API endpoint configuration:');
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  console.log('Supabase URL:', baseUrl);
  
  // Test direct REST API call
  try {
    const response = await fetch(`${baseUrl}/rest/v1/master_data.profiles?select=id,user_id&limit=1`, {
      headers: {
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Direct REST API response:', response.status);
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Direct API call successful, data length:', data.length);
    } else {
      const errorText = await response.text();
      console.log('❌ Direct API call failed:', errorText);
    }
  } catch (e) {
    console.log('❌ Direct API call error:', e.message);
  }

  console.log('\n✅ All access method tests completed!');
}

testAllAccessMethods();