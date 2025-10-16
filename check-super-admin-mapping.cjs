const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkSuperAdminMapping() {
    console.log('\n🔍 Super Admin Privilege Mapping Analysis\n');
    console.log('============================================================\n');

    // 1. Check platform_roles table for super_admin role
    console.log('📋 Step 1: Checking platform_roles table...');
    const { data: roles, error: rolesError } = await supabase
        .from('platform_roles')
        .select('*')
        .or('role_name.ilike.%super%,role_name.ilike.%admin%')
        .order('privilege_level', { ascending: false });

    if (rolesError) {
        console.error('❌ Error fetching roles:', rolesError.message);
    } else {
        console.log(`\n✅ Found ${roles?.length || 0} admin-related roles:\n`);
        roles?.forEach(role => {
            console.log(`   Role: ${role.role_name}`);
            console.log(`   Display Name: ${role.role_display_name}`);
            console.log(`   Privilege Level: ${role.privilege_level}`);
            console.log(`   Active: ${role.is_active}`);
            console.log(`   Created: ${new Date(role.created_at).toLocaleDateString()}`);
            console.log('   ---');
        });
    }

    // 2. Check profiles table for privilege_level field
    console.log('\n📋 Step 2: Checking profiles table structure...');
    const { data: profileColumns, error: columnsError } = await supabase.rpc('get_table_columns', {
        table_schema: 'master_data',
        table_name: 'profiles'
    }).catch(() => null);

    // Fallback: Query profiles with potential privilege fields
    const { data: sampleProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1)
        .single();

    if (sampleProfile) {
        console.log('\n✅ Profile table fields related to privileges:');
        Object.keys(sampleProfile).forEach(key => {
            if (key.toLowerCase().includes('privilege') || 
                key.toLowerCase().includes('admin') || 
                key.toLowerCase().includes('role') ||
                key.toLowerCase().includes('level')) {
                console.log(`   • ${key}: ${sampleProfile[key]}`);
            }
        });
    }

    // 3. Check user_role_assignments
    console.log('\n📋 Step 3: Checking user_role_assignments...');
    const { data: assignments, error: assignError } = await supabase
        .from('user_role_assignments')
        .select(`
            *,
            platform_roles (
                role_name,
                role_display_name,
                privilege_level
            ),
            profiles (
                email,
                full_name
            )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(10);

    if (assignError) {
        console.error('❌ Error fetching assignments:', assignError.message);
    } else {
        console.log(`\n✅ Found ${assignments?.length || 0} active role assignments:\n`);
        assignments?.forEach(assign => {
            console.log(`   User: ${assign.profiles?.email || 'N/A'}`);
            console.log(`   Role: ${assign.platform_roles?.role_name || 'N/A'}`);
            console.log(`   Privilege Level: ${assign.platform_roles?.privilege_level || 'N/A'}`);
            console.log(`   Assigned: ${new Date(assign.assigned_at).toLocaleDateString()}`);
            console.log('   ---');
        });
    }

    // 4. Check Tony's specific privileges
    console.log('\n📋 Step 4: Checking Tony\'s super admin status...');
    const { data: tony, error: tonyError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', 'tony@fusionduotech.com')
        .single();

    if (tony) {
        console.log('\n✅ Tony\'s profile:');
        console.log(`   Email: ${tony.email}`);
        console.log(`   Name: ${tony.full_name}`);
        console.log(`   User Platform ID: ${tony.user_platform_id}`);
        console.log(`   User ID: ${tony.user_id}`);
        
        // Check all privilege-related fields
        Object.keys(tony).forEach(key => {
            if (key.toLowerCase().includes('privilege') || 
                key.toLowerCase().includes('admin') || 
                key.toLowerCase().includes('super')) {
                console.log(`   ${key}: ${tony[key]}`);
            }
        });

        // Check Tony's role assignments
        const { data: tonyRoles, error: tonyRolesError } = await supabase
            .from('user_role_assignments')
            .select(`
                *,
                platform_roles (
                    role_name,
                    role_display_name,
                    privilege_level
                )
            `)
            .eq('user_id', tony.user_id)
            .eq('is_active', true);

        if (tonyRoles && tonyRoles.length > 0) {
            console.log('\n   Assigned Roles:');
            tonyRoles.forEach(role => {
                console.log(`   • ${role.platform_roles?.role_name} (Level ${role.platform_roles?.privilege_level})`);
            });
        } else {
            console.log('\n   ⚠️  No active role assignments found');
        }
    }

    // 5. Check for database functions that determine super_admin
    console.log('\n📋 Step 5: Checking database functions...');
    const { data: functions, error: funcError } = await supabase.rpc('list_functions').catch(() => null);
    
    console.log('\n   Looking for super_admin related functions:');
    console.log('   • is_platform_admin()');
    console.log('   • is_super_admin()');
    console.log('   • get_user_privilege_level()');
    console.log('   • has_super_admin_access()');

    // 6. Summary
    console.log('\n============================================================');
    console.log('SUMMARY - Super Admin Privilege Mapping:');
    console.log('============================================================\n');
    
    console.log('Super admin privileges can be granted through:');
    console.log('1. 📊 platform_roles table:');
    console.log('   - role_name containing "super_admin" or similar');
    console.log('   - Higher privilege_level numbers = higher access\n');
    
    console.log('2. 👤 profiles table:');
    console.log('   - May have privilege_level or admin flag fields');
    console.log('   - Direct user-level privilege assignment\n');
    
    console.log('3. 🔗 user_role_assignments table:');
    console.log('   - Links users to platform_roles');
    console.log('   - is_active flag controls current access\n');
    
    console.log('4. 🔐 Database functions:');
    console.log('   - is_platform_admin() - checks if user is platform admin');
    console.log('   - Email-based checks (e.g., tony@fusionduotech.com)');
    console.log('   - RLS policies use these functions\n');
}

checkSuperAdminMapping().catch(console.error);
