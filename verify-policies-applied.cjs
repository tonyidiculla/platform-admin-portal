require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function verifyPolicies() {
  console.log('🔍 Checking RLS policies on pets table...\n');

  try {
    // Check if RLS is enabled
    const { data: rlsCheck, error: rlsError } = await supabase.rpc('exec_sql', {
      sql: `
        SELECT relname, relrowsecurity 
        FROM pg_class 
        WHERE relname = 'pets' 
        AND relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'master_data');
      `
    });

    if (rlsError) {
      console.log('⚠️  Cannot check RLS status via RPC, checking policies directly...\n');
    } else {
      console.log('RLS Status:', rlsCheck);
    }

    // Check policies using direct query
    const { data: policies, error } = await supabase.rpc('exec_sql', {
      sql: `
        SELECT 
          policyname, 
          cmd,
          qual,
          with_check
        FROM pg_policies 
        WHERE schemaname = 'master_data' 
        AND tablename = 'pets'
        ORDER BY policyname;
      `
    });

    if (error) {
      console.log('⚠️  Cannot query via RPC. Please run this SQL manually in Supabase Dashboard:\n');
      console.log(`
-- Check RLS status
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname = 'pets' 
AND relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'master_data');

-- Check policies
SELECT 
  policyname, 
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets'
ORDER BY policyname;
      `);
      return;
    }

    if (!policies || policies.length === 0) {
      console.log('❌ NO POLICIES FOUND on master_data.pets table!\n');
      console.log('You need to run the APPLY_PETS_RLS_POLICIES.sql file in Supabase Dashboard.');
      return;
    }

    console.log(`✅ Found ${policies.length} policies on pets table:\n`);
    policies.forEach((policy, index) => {
      console.log(`${index + 1}. ${policy.policyname}`);
      console.log(`   Operation: ${policy.cmd}`);
      console.log(`   Filter: ${policy.qual || 'N/A'}`);
      console.log(`   Check: ${policy.with_check || 'N/A'}`);
      console.log('');
    });

    // Expected policies
    const expectedPolicies = [
      'authenticated_select_own_pets',
      'authenticated_insert_own_pets',
      'authenticated_update_own_pets',
      'authenticated_delete_own_pets'
    ];

    const foundPolicyNames = policies.map(p => p.policyname);
    const missingPolicies = expectedPolicies.filter(p => !foundPolicyNames.includes(p));

    if (missingPolicies.length > 0) {
      console.log('⚠️  MISSING POLICIES:');
      missingPolicies.forEach(p => console.log(`   - ${p}`));
      console.log('\nYou need to apply the missing policies from APPLY_PETS_RLS_POLICIES.sql');
    } else {
      console.log('✅ ALL REQUIRED POLICIES ARE IN PLACE!\n');
      console.log('🔄 Next step: REFRESH YOUR BROWSER SESSION');
      console.log('   1. Go to http://localhost:4000');
      console.log('   2. Log out completely');
      console.log('   3. Log back in as tony@fusionduotech.com');
      console.log('   4. Navigate to /pets');
      console.log('   5. Try editing and saving Giorno\n');
      console.log('💡 This will get you a fresh JWT token with the new policies applied.');
    }

  } catch (err) {
    console.error('❌ Error checking policies:', err.message);
    console.log('\n📝 Please run this SQL manually in Supabase Dashboard SQL Editor:\n');
    console.log(`
-- Check if RLS is enabled
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname = 'pets' 
AND relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'master_data');

-- List all policies
SELECT 
  policyname, 
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets'
ORDER BY policyname;
    `);
  }
}

verifyPolicies();
