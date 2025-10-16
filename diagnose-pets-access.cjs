require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false }
});

async function diagnose() {
  console.log('🔍 COMPREHENSIVE PETS TABLE DIAGNOSIS\n');
  console.log('='.repeat(80));

  // 1. Direct query to check table grants
  console.log('\n1️⃣  CHECKING TABLE GRANTS FOR AUTHENTICATED ROLE');
  console.log('-'.repeat(80));
  
  const { data: grants, error: grantsError } = await supabase
    .rpc('exec_sql', {
      sql: `
        SELECT 
          grantee,
          string_agg(privilege_type, ', ' ORDER BY privilege_type) as privileges
        FROM information_schema.table_privileges
        WHERE table_schema = 'master_data'
        AND table_name = 'pets'
        GROUP BY grantee
        ORDER BY grantee;
      `
    });

  if (grantsError) {
    console.log('⚠️  exec_sql RPC not available. Trying direct table query...\n');
    
    // Try a direct approach
    const query = `
SELECT 
  grantee,
  string_agg(privilege_type, ', ' ORDER BY privilege_type) as privileges
FROM information_schema.table_privileges
WHERE table_schema = 'master_data'
AND table_name = 'pets'
GROUP BY grantee
ORDER BY grantee;
    `;
    
    console.log('📝 Please run this SQL in Supabase Dashboard SQL Editor:');
    console.log(query);
  } else if (grants) {
    console.log('Table Grants:');
    grants.forEach(g => {
      const isAuth = g.grantee === 'authenticated';
      const symbol = isAuth ? '🔑' : '  ';
      console.log(`${symbol} ${g.grantee}: ${g.privileges}`);
    });

    const hasAuthenticated = grants.some(g => g.grantee === 'authenticated');
    if (!hasAuthenticated) {
      console.log('\n❌ PROBLEM FOUND: No grants for "authenticated" role!');
      console.log('\n💡 SOLUTION: Run this SQL in Supabase Dashboard:');
      console.log(`
GRANT SELECT, INSERT, UPDATE, DELETE 
ON master_data.pets 
TO authenticated;
      `);
    } else {
      const authGrant = grants.find(g => g.grantee === 'authenticated');
      const hasUpdate = authGrant.privileges.includes('UPDATE');
      if (!hasUpdate) {
        console.log('\n❌ PROBLEM FOUND: authenticated role missing UPDATE privilege!');
        console.log('\n💡 SOLUTION: Run this SQL in Supabase Dashboard:');
        console.log(`
GRANT UPDATE ON master_data.pets TO authenticated;
        `);
      } else {
        console.log('\n✅ authenticated role has proper grants');
      }
    }
  }

  // 2. Check RLS policies
  console.log('\n2️⃣  CHECKING RLS POLICIES');
  console.log('-'.repeat(80));

  const { data: policies, error: policiesError } = await supabase
    .rpc('exec_sql', {
      sql: `
        SELECT 
          policyname,
          CASE cmd
            WHEN 'r' THEN 'SELECT'
            WHEN 'a' THEN 'INSERT'  
            WHEN 'w' THEN 'UPDATE'
            WHEN 'd' THEN 'DELETE'
            WHEN '*' THEN 'ALL'
          END as operation
        FROM pg_policies
        WHERE schemaname = 'master_data'
        AND tablename = 'pets'
        ORDER BY policyname;
      `
    });

  if (policiesError) {
    console.log('⚠️  Cannot query policies via RPC\n');
    console.log('📝 Please run this SQL in Supabase Dashboard:');
    console.log(`
SELECT 
  policyname,
  cmd as operation
FROM pg_policies
WHERE schemaname = 'master_data'
AND tablename = 'pets'
ORDER BY policyname;
    `);
  } else if (policies && policies.length > 0) {
    console.log(`Found ${policies.length} policies:`);
    policies.forEach((p, i) => {
      console.log(`  ${i + 1}. ${p.policyname} (${p.operation})`);
    });

    const hasUpdatePolicy = policies.some(p => p.operation === 'UPDATE');
    if (!hasUpdatePolicy) {
      console.log('\n❌ PROBLEM FOUND: No UPDATE policy exists!');
    } else {
      console.log('\n✅ UPDATE policy exists');
    }
  } else {
    console.log('❌ NO POLICIES FOUND!');
    console.log('\n💡 You need to apply RLS policies from APPLY_PETS_RLS_POLICIES.sql');
  }

  // 3. Check RLS is enabled
  console.log('\n3️⃣  CHECKING IF RLS IS ENABLED');
  console.log('-'.repeat(80));

  const { data: rlsCheck, error: rlsError } = await supabase
    .rpc('exec_sql', {
      sql: `
        SELECT 
          tablename,
          rowsecurity as rls_enabled
        FROM pg_tables
        WHERE schemaname = 'master_data'
        AND tablename = 'pets';
      `
    });

  if (rlsError) {
    console.log('⚠️  Cannot check RLS status\n');
    console.log('📝 Please run this SQL in Supabase Dashboard:');
    console.log(`
SELECT 
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'master_data'
AND tablename = 'pets';
    `);
  } else if (rlsCheck && rlsCheck.length > 0) {
    const isEnabled = rlsCheck[0].rls_enabled;
    console.log(`RLS Enabled: ${isEnabled ? '✅ YES' : '❌ NO'}`);
    
    if (!isEnabled) {
      console.log('\n💡 SOLUTION: Run this SQL in Supabase Dashboard:');
      console.log(`
ALTER TABLE master_data.pets ENABLE ROW LEVEL SECURITY;
      `);
    }
  }

  // 4. Test actual access
  console.log('\n4️⃣  TESTING ACTUAL TABLE ACCESS');
  console.log('-'.repeat(80));

  // Service role test
  const { data: servicePets, error: serviceError } = await supabase
    .from('pets')
    .select('id, name')
    .limit(1);

  if (serviceError) {
    console.log('❌ Service role CANNOT access pets:', serviceError.message);
  } else {
    console.log(`✅ Service role can read: ${servicePets?.length || 0} pets`);
  }

  // Try UPDATE with service role
  if (servicePets && servicePets.length > 0) {
    const testPet = servicePets[0];
    const { error: updateError } = await supabase
      .from('pets')
      .update({ notes: 'test' })
      .eq('id', testPet.id);

    if (updateError) {
      console.log('❌ Service role CANNOT update:', updateError.message);
    } else {
      console.log('✅ Service role can update');
    }
  }

  // 5. Check the specific user and pet
  console.log('\n5️⃣  CHECKING TONY\'S ACCOUNT AND PET OWNERSHIP');
  console.log('-'.repeat(80));

  const { data: profile } = await supabase
    .from('profiles')
    .select('email, user_id, user_platform_id, privilege_level')
    .eq('email', 'tony@fusionduotech.com')
    .single();

  if (profile) {
    console.log('Tony\'s Profile:');
    console.log(`  Email: ${profile.email}`);
    console.log(`  User ID: ${profile.user_id}`);
    console.log(`  Platform ID: ${profile.user_platform_id}`);
    console.log(`  Privilege: ${profile.privilege_level}`);

    // Check if user_id is linked
    if (!profile.user_id) {
      console.log('\n❌ PROBLEM: user_id is NULL!');
      console.log('💡 SOLUTION: Run this SQL:');
      console.log(`
UPDATE master_data.profiles 
SET user_id = (SELECT id FROM auth.users WHERE email = 'tony@fusionduotech.com')
WHERE email = 'tony@fusionduotech.com';
      `);
    } else {
      console.log('✅ user_id is linked');

      // Check pets
      const { data: pets } = await supabase
        .from('pets')
        .select('id, pet_platform_id, name, user_platform_id')
        .eq('user_platform_id', profile.user_platform_id);

      if (pets && pets.length > 0) {
        console.log(`\n✅ Tony owns ${pets.length} pet(s):`);
        pets.forEach(p => {
          console.log(`  - ${p.name} (${p.pet_platform_id})`);
        });
      }
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('🎯 DIAGNOSIS COMPLETE');
  console.log('='.repeat(80));
  console.log('\nIf you see SQL queries above, run them in Supabase Dashboard > SQL Editor');
}

diagnose().catch(err => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
