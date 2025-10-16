require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkPolicies() {
    console.log('\n🔍 Checking RLS Policies on pets table\n');
    console.log('============================================================\n');

    // Use raw SQL to check policies
    const { data: policies, error } = await supabase.rpc('exec_sql', {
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
    }).catch(() => ({ data: null, error: { message: 'RPC function not available' } }));

    if (error) {
        console.log('⚠️  Cannot use RPC, trying direct query...\n');
        
        // Try alternative approach - check if table has RLS enabled
        const { data: tableInfo } = await supabase
            .schema('master_data')
            .from('pets')
            .select('*')
            .limit(0);
        
        console.log('Table query result:', tableInfo !== undefined ? 'Accessible' : 'Not accessible');
    }

    // Try to get policy info via SQL query
    const checkSQL = `
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles::text[],
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'master_data' 
AND tablename = 'pets'
ORDER BY policyname;
    `;

    console.log('📋 SQL Query to check policies:\n');
    console.log(checkSQL);
    console.log('\n👆 Run this in Supabase SQL Editor to see policies\n');

    // Check if RLS is enabled on the table
    console.log('============================================================');
    console.log('🔍 Checking if RLS is enabled on pets table...\n');

    const checkRLSSQL = `
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'master_data' 
AND tablename = 'pets';
    `;

    console.log('SQL to check RLS status:\n');
    console.log(checkRLSSQL);
    console.log('\n============================================================');
    console.log('📊 MIGRATION FILES TO CHECK:\n');

    const migrationFiles = [
        'supabase/migrations/complete_pets_rls_fix.sql',
        'supabase/migrations/pets_rls_policies.sql',
        'supabase/migrations/pets_rls_policies_fixed.sql'
    ];

    console.log('Look for these migration files:');
    migrationFiles.forEach(file => {
        console.log(`   • ${file}`);
    });

    console.log('\n============================================================');
    console.log('🎯 LIKELY ISSUE:\n');
    console.log('The RLS policies migration may not have been applied to Supabase.');
    console.log('\nTO FIX:');
    console.log('1. Go to Supabase Dashboard → SQL Editor');
    console.log('2. Run the SQL from: supabase/migrations/complete_pets_rls_fix.sql');
    console.log('3. This will create the necessary RLS policies\n');
}

checkPolicies().catch(console.error);
