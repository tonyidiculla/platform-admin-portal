const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkTonyPrivileges() {
    console.log('\n�� Checking Tony\'s Privilege Level\n');
    console.log('============================================================\n');

    // Get Tony's profile
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', 'tony@fusionduotech.com')
        .single();

    if (profileError) {
        console.error('❌ Error fetching profile:', profileError.message);
        return;
    }

    if (!profile) {
        console.log('❌ Tony\'s profile not found!');
        return;
    }

    console.log('✅ Tony\'s Complete Profile:\n');
    console.log(`📧 Email: ${profile.email}`);
    console.log(`👤 Full Name: ${profile.full_name}`);
    console.log(`🆔 User ID: ${profile.user_id}`);
    console.log(`🏷️  Platform ID: ${profile.user_platform_id}`);
    console.log(`🔑 Privilege Level: ${profile.privilege_level || 'NOT SET'}`);
    console.log(`✅ Is Active: ${profile.is_active}`);
    console.log(`📅 Created: ${new Date(profile.created_at).toLocaleString()}`);
    
    console.log('\n📋 All Profile Fields with Admin/Privilege/Role Keywords:\n');
    Object.keys(profile).forEach(key => {
        if (key.includes('admin') || 
            key.includes('super') || 
            key.includes('privilege') || 
            key.includes('role') ||
            key.includes('permission')) {
            console.log(`   ${key}: ${profile[key]}`);
        }
    });

    // Check role assignments
    console.log('\n📋 Checking Role Assignments...\n');
    const { data: assignments, error: assignError } = await supabase
        .from('user_role_assignments')
        .select(`
            *,
            platform_roles (
                role_name,
                role_display_name,
                privilege_level
            )
        `)
        .eq('user_id', profile.user_id)
        .eq('is_active', true);

    if (!assignError && assignments && assignments.length > 0) {
        console.log('✅ Active Role Assignments:');
        assignments.forEach(role => {
            console.log(`   • ${role.platform_roles?.role_name} (${role.platform_roles?.role_display_name})`);
            console.log(`     Privilege Level: ${role.platform_roles?.privilege_level}`);
            console.log(`     Assigned: ${new Date(role.assigned_at).toLocaleString()}`);
        });
    } else {
        console.log('⚠️  No active role assignments found');
        if (assignError) {
            console.log('   Error:', assignError.message);
        }
    }

    // Check hardcoded admin status
    console.log('\n📋 Hardcoded Admin Status:\n');
    console.log('✅ Tony is HARDCODED as platform admin in is_platform_admin() function');
    console.log('   This means Tony has super admin access regardless of database settings');

    // Summary
    console.log('\n============================================================');
    console.log('SUMMARY - Tony\'s Access Level:');
    console.log('============================================================\n');

    const hasPrivilegeLevel = profile.privilege_level === 'platform_admin';
    const isHardcoded = true; // tony@fusionduotech.com is hardcoded
    const hasRoleAssignment = assignments && assignments.length > 0;

    if (hasPrivilegeLevel) {
        console.log('✅ privilege_level = "platform_admin" (SUPER ADMIN)');
    } else {
        console.log(`⚠️  privilege_level = "${profile.privilege_level || 'NOT SET'}" (Not super admin)`);
    }

    if (isHardcoded) {
        console.log('✅ Email hardcoded in is_platform_admin() function (SUPER ADMIN)');
    }

    if (hasRoleAssignment) {
        console.log('✅ Has active role assignment(s)');
    } else {
        console.log('⚠️  No active role assignments');
    }

    console.log('\n🎯 OVERALL ACCESS: ');
    if (hasPrivilegeLevel || isHardcoded) {
        console.log('   ✅✅✅ SUPER ADMIN (Full Platform Access) ✅✅✅');
    } else {
        console.log('   ⚠️  LIMITED ACCESS (Not super admin)');
    }

    console.log('\n');
}

checkTonyPrivileges().catch(console.error);
