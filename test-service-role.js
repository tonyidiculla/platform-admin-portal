/**
 * Test master_data access with service role
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

async function testWithServiceRole() {
  console.log('Testing master_data access with service role...');
  
  // Try with service role if available
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (serviceRoleKey) {
    console.log('\nUsing service role key...');
    const serviceClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      serviceRoleKey
    );
    
    try {
      const { data, error } = await serviceClient
        .from('master_data.profiles')
        .select('id, user_id, first_name, last_name, email')
        .limit(5);
      
      console.log('Service role result:', { 
        hasData: !!data, 
        dataCount: data?.length,
        error: error?.message 
      });
      
      if (data && data.length > 0) {
        console.log('Sample data:', data[0]);
      }
    } catch (e) {
      console.log('Service role error:', e.message);
    }
  } else {
    console.log('No service role key found in environment');
  }

  // Check environment variables
  console.log('\nEnvironment check:');
  console.log('SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 30) + '...');
  console.log('Has ANON_KEY:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  console.log('Has SERVICE_KEY:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);

  // Try alternative schema access patterns
  console.log('\nTesting schema access patterns:');
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // Test if we can access information_schema
  try {
    const { data, error } = await client
      .from('information_schema.tables')
      .select('table_schema, table_name')
      .eq('table_schema', 'master_data')
      .limit(5);
    
    console.log('Schema tables check:', { 
      hasData: !!data, 
      dataCount: data?.length,
      error: error?.message 
    });
    
    if (data) {
      console.log('Found tables in master_data schema:', data);
    }
  } catch (e) {
    console.log('Cannot access information_schema:', e.message);
  }
}

testWithServiceRole();