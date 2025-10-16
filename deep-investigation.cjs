require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !serviceRoleKey || !anonKey) {
  console.error('❌ Missing environment variables');
  process.exit(1);
}

const serviceClient = createClient(supabaseUrl, serviceRoleKey);
const anonClient = createClient(supabaseUrl, anonKey);

async function deepInvestigation() {
  console.log('🔍 DEEP INVESTIGATION - Pets Table Access\n');
  console.log('='.repeat(80));

  try {
    // 1. Check if pets table exists and its schema
    console.log('\n📋 1. CHECKING TABLE SCHEMA');
    console.log('-'.repeat(80));
    const { data: tableInfo, error: tableError } = await serviceClient
      .from('information_schema.tables')
      .select('*')
      .eq('table_schema', 'master_data')
      .eq('table_name', 'pets');

    if (tableError) {
      console.log('Using raw query for table info...');
      const { data: rawTableInfo } = await serviceClient.rpc('exec_sql', {
        sql: `
          SELECT 
            schemaname,
            tablename,
            tableowner
          FROM pg_tables 
          WHERE schemaname = 'master_data' 
          AND tablename = 'pets';
        `
      }).catch(() => ({ data: null }));
      
      if (rawTableInfo) {
        console.log('Table Info:', rawTableInfo);
      }
    } else {
      console.log('Table exists:', tableInfo ? 'YES ✅' : 'NO ❌');
    }

    // 2. Check RLS is enabled
    console.log('\n🔒 2. CHECKING RLS STATUS');
    console.log('-'.repeat(80));
    const { data: rlsStatus } = await serviceClient.rpc('exec_sql', {
      sql: `
        SELECT 
          schemaname,
          tablename,
          rowsecurity as rls_enabled
        FROM pg_tables 
        WHERE schemaname = 'master_data' 
        AND tablename = 'pets';
      `
    }).catch(() => ({ data: null }));

    if (rlsStatus) {
      console.log('RLS Enabled:', rlsStatus);
    } else {
      console.log('⚠️  Could not check RLS status via RPC');
    }

    // 3. List ALL policies on pets table
    console.log('\n📜 3. LISTING ALL POLICIES');
    console.log('-'.repeat(80));
    const { data: policies } = await serviceClient.rpc('exec_sql', {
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
        AND tablename = 'pets'
        ORDER BY policyname;
      `
    }).catch(() => ({ data: null }));

    if (policies && policies.length > 0) {
      console.log(`Found ${policies.length} policies:`);
      policies.forEach((p, i) => {
        console.log(`\n  Policy ${i + 1}: ${p.policyname}`);
        console.log(`    Command: ${p.cmd}`);
        console.log(`    Roles: ${p.roles}`);
        console.log(`    Permissive: ${p.permissive}`);
        console.log(`    Using: ${p.qual || 'N/A'}`);
        console.log(`    With Check: ${p.with_check || 'N/A'}`);
      });
    } else {
      console.log('❌ NO POLICIES FOUND!');
    }

    // 4. Check table permissions for different roles
    console.log('\n👥 4. CHECKING TABLE PERMISSIONS');
    console.log('-'.repeat(80));
    const { data: perms } = await serviceClient.rpc('exec_sql', {
      sql: `
        SELECT 
          grantee,
          privilege_type
        FROM information_schema.table_privileges
        WHERE table_schema = 'master_data'
        AND table_name = 'pets'
        ORDER BY grantee, privilege_type;
      `
    }).catch(() => ({ data: null }));

    if (perms) {
      console.log('Table Privileges:');
      const groupedPerms = {};
      perms.forEach(p => {
        if (!groupedPerms[p.grantee]) groupedPerms[p.grantee] = [];
        groupedPerms[p.grantee].push(p.privilege_type);
      });
      Object.entries(groupedPerms).forEach(([role, privs]) => {
        console.log(`  ${role}: ${privs.join(', ')}`);
      });
    }

    // 5. Test SERVICE ROLE access
    console.log('\n🔑 5. TESTING SERVICE ROLE ACCESS');
    console.log('-'.repeat(80));
    const { data: servicePets, error: serviceError } = await serviceClient
      .from('pets')
      .select('*')
      .limit(1);

    if (serviceError) {
      console.log('❌ Service Role CANNOT read:', serviceError.message);
    } else {
      console.log(`✅ Service Role CAN read: ${servicePets?.length || 0} pets found`);
    }

    // 6. Test UPDATE with service role
    if (servicePets && servicePets.length > 0) {
      const testPet = servicePets[0];
      const { error: updateError } = await serviceClient
        .from('pets')
        .update({ notes: testPet.notes || 'test' })
        .eq('id', testPet.id);

      if (updateError) {
        console.log('❌ Service Role CANNOT update:', updateError.message);
      } else {
        console.log('✅ Service Role CAN update');
      }
    }

    // 7. Check if user tony exists and is authenticated
    console.log('\n👤 6. CHECKING USER AUTHENTICATION');
    console.log('-'.repeat(80));
    const { data: userProfile } = await serviceClient
      .from('profiles')
      .select('*')
      .eq('email', 'tony@fusionduotech.com')
      .single();

    if (userProfile) {
      console.log('User Profile:', {
        email: userProfile.email,
        user_id: userProfile.user_id,
        user_platform_id: userProfile.user_platform_id,
        privilege_level: userProfile.privilege_level
      });

      // Check pets owned by this user
      const { data: userPets } = await serviceClient
        .from('pets')
        .select('pet_platform_id, name, user_platform_id')
        .eq('user_platform_id', userProfile.user_platform_id);

      console.log(`\n  Pets owned by ${userProfile.user_platform_id}:`, userPets?.length || 0);
      if (userPets && userPets.length > 0) {
        userPets.forEach(pet => {
          console.log(`    - ${pet.name} (${pet.pet_platform_id})`);
        });
      }
    }

    // 8. Test ANON CLIENT access (simulating browser)
    console.log('\n🌐 7. TESTING ANON CLIENT ACCESS (Browser Simulation)');
    console.log('-'.repeat(80));
    
    // Try to read as anon
    const { data: anonPets, error: anonError } = await anonClient
      .from('pets')
      .select('*')
      .limit(1);

    if (anonError) {
      console.log('❌ Anon Client CANNOT read:', anonError.message);
      console.log('   Code:', anonError.code);
      console.log('   Details:', anonError.details);
      console.log('   Hint:', anonError.hint);
    } else {
      console.log(`✅ Anon Client CAN read: ${anonPets?.length || 0} pets`);
    }

    // 9. Check if authenticated role has proper setup
    console.log('\n🔐 8. CHECKING AUTHENTICATED ROLE');
    console.log('-'.repeat(80));
    const { data: authRolePerms } = await serviceClient.rpc('exec_sql', {
      sql: `
        SELECT 
          grantee,
          privilege_type,
          is_grantable
        FROM information_schema.table_privileges
        WHERE table_schema = 'master_data'
        AND table_name = 'pets'
        AND grantee IN ('authenticated', 'anon', 'public')
        ORDER BY grantee, privilege_type;
      `
    }).catch(() => ({ data: null }));

    if (authRolePerms && authRolePerms.length > 0) {
      console.log('Authenticated/Anon/Public role permissions:');
      authRolePerms.forEach(p => {
        console.log(`  ${p.grantee}: ${p.privilege_type} (grantable: ${p.is_grantable})`);
      });
    } else {
      console.log('❌ NO permissions found for authenticated/anon/public roles!');
      console.log('\n💡 This is likely the issue. You need to grant permissions:');
      console.log('\n  GRANT SELECT, INSERT, UPDATE, DELETE ON master_data.pets TO authenticated;');
    }

    // 10. Check the actual policy definitions
    console.log('\n📝 9. DETAILED POLICY ANALYSIS');
    console.log('-'.repeat(80));
    const { data: policyDefs } = await serviceClient.rpc('exec_sql', {
      sql: `
        SELECT 
          pol.polname as policy_name,
          pol.polcmd as command,
          CASE pol.polcmd
            WHEN 'r' THEN 'SELECT'
            WHEN 'a' THEN 'INSERT'
            WHEN 'w' THEN 'UPDATE'
            WHEN 'd' THEN 'DELETE'
            WHEN '*' THEN 'ALL'
          END as operation,
          pg_get_expr(pol.polqual, pol.polrelid) as using_clause,
          pg_get_expr(pol.polwithcheck, pol.polrelid) as check_clause,
          pol.polroles as role_ids
        FROM pg_policy pol
        JOIN pg_class pc ON pol.polrelid = pc.oid
        JOIN pg_namespace pn ON pc.relnamespace = pn.oid
        WHERE pn.nspname = 'master_data'
        AND pc.relname = 'pets'
        ORDER BY pol.polname;
      `
    }).catch(() => ({ data: null }));

    if (policyDefs && policyDefs.length > 0) {
      console.log(`Found ${policyDefs.length} policy definitions:\n`);
      policyDefs.forEach((p, i) => {
        console.log(`  ${i + 1}. ${p.policy_name}`);
        console.log(`     Operation: ${p.operation}`);
        console.log(`     Using: ${p.using_clause || 'N/A'}`);
        console.log(`     Check: ${p.check_clause || 'N/A'}`);
        console.log(`     Role IDs: ${p.role_ids}`);
        console.log('');
      });
    } else {
      console.log('❌ NO policy definitions found!');
    }

    console.log('\n' + '='.repeat(80));
    console.log('🎯 DIAGNOSIS COMPLETE');
    console.log('='.repeat(80));

  } catch (err) {
    console.error('\n❌ Investigation Error:', err.message);
    console.error('Stack:', err.stack);
  }
}

deepInvestigation();
