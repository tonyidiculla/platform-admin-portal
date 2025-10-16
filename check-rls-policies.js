import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkRLSPolicies() {
  console.log('🔍 Checking RLS policies on user_to_role_assignment table...\n');
  
  // Query the pg_policies view to see existing policies
  const { data, error } = await supabase
    .rpc('exec_sql', { 
      sql: `
        SELECT 
          schemaname,
          tablename,
          policyname,
          permissive,
          roles,
          cmd,
          qual,
          with_check
        FROM pg_policies 
        WHERE schemaname = 'master_data' 
        AND tablename = 'user_to_role_assignment';
      `
    });
    
  if (error) {
    console.log('❌ Error:', error.message);
    console.log('Trying alternative method...\n');
    
    // Alternative: check if RLS is enabled
    const { data: rlsData, error: rlsError } = await supabase
      .from('pg_tables')
      .select('*')
      .eq('schemaname', 'master_data')
      .eq('tablename', 'user_to_role_assignment');
      
    console.log('RLS check:', rlsData, rlsError);
  } else {
    console.log('📋 Current RLS Policies:');
    console.log(JSON.stringify(data, null, 2));
  }
}

checkRLSPolicies().catch(console.error);
