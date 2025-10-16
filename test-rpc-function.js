import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const client = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL, 
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testRPCFunction() {
  console.log('Testing RPC function call...');
  
  try {
    // List all available tables in public schema
    console.log('Listing available tables...');
    const { data: tables, error: tableError } = await client
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');
    console.log('Available tables:', tables);
    
    // Test the auth.users table
    console.log('\nTesting auth user access...');
    const { data: { user }, error: authError } = await client.auth.getUser();
    console.log('Current auth user:', { user, authError });
    
    // Try to get profile using user ID if we have one
    if (user) {
      console.log('\nTesting profile access with user ID...');
      const { data: profileByUser, error: profileByUserError } = await client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      console.log('Profile by user ID:', { profileByUser, profileByUserError });
    }
    
    // Check if there are any RPC functions available
    console.log('\nListing available RPC functions...');
    const { data: functions, error: funcError } = await client.rpc('help');
    console.log('Help function result:', { functions, funcError });
    
  } catch (err) {
    console.error('Catch block error:', err);
  }
  
  process.exit(0);
}

testRPCFunction();