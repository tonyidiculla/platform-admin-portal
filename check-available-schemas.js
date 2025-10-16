/**
 * Check what schemas and tables are actually available
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

async function checkAvailableSchemas() {
  console.log('Checking available schemas and tables...');
  
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // Try to access PostgREST introspection endpoint
  console.log('\n1. Checking PostgREST introspection:');
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
      headers: {
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
      }
    });
    
    if (response.ok) {
      const text = await response.text();
      console.log('PostgREST root response available');
      // Look for schema information in the response
      if (text.includes('master_data')) {
        console.log('Found master_data references in API');
      } else {
        console.log('No master_data references found in API');
      }
    }
  } catch (e) {
    console.log('Cannot access PostgREST root:', e.message);
  }

  // Try different known table names
  console.log('\n2. Testing known table patterns:');
  const tablePatterns = [
    'profiles', 
    'master_data_profiles',
    'masterdata_profiles',
    'user_profiles',
    'users'
  ];

  for (const pattern of tablePatterns) {
    try {
      const { data, error } = await client
        .from(pattern)
        .select('count()', { count: 'exact' })
        .limit(1);
      
      if (!error) {
        console.log(`✅ Found table: ${pattern}`);
        
        // Try to get column info
        const { data: columns, error: colError } = await client
          .from(pattern)
          .select('*')
          .limit(1);
        
        if (!colError && columns && columns[0]) {
          console.log(`  Columns: ${Object.keys(columns[0]).join(', ')}`);
        }
      }
    } catch (e) {
      // Silently continue
    }
  }

  // Check if we need to use RPC functions instead
  console.log('\n3. Checking available RPC functions:');
  try {
    const { data, error } = await client.rpc('get_current_user_profile');
    if (!error) {
      console.log('✅ get_current_user_profile RPC function exists');
    }
  } catch (e) {
    console.log('get_current_user_profile RPC not available');
  }

  console.log('\n✅ Schema check completed!');
}

checkAvailableSchemas();