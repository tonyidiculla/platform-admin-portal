#!/usr/bin/env node
/**
 * Grant Super Admin Privileges to a User
 * Usage: node grant-super-admin.cjs <email>
 * Example: node grant-super-admin.cjs john@example.com
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing environment variables!');
    console.error('   Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function grantSuperAdmin(email) {
    console.log('\n🔐 Granting Super Admin Privileges\n');
    console.log('============================================================\n');
    console.log(`Target user: ${email}\n`);

    // Step 1: Get user from profiles
    console.log('📋 Step 1: Finding user profile...');
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .single();

    if (profileError || !profile) {
        console.error('❌ User not found!');
        console.error('   Error:', profileError?.message);
        console.error('\n   Make sure the user exists and has logged in at least once.');
        process.exit(1);
    }

    console.log('✅ User found:');
    console.log(`   User ID: ${profile.user_id}`);
    console.log(`   Platform ID: ${profile.user_platform_id}`);
    console.log(`   Name: ${profile.full_name}`);
    console.log(`   Current privilege: ${profile.privilege_level || 'none'}`);

    // Step 2: Update privilege_level in profiles
    console.log('\n📋 Step 2: Setting privilege_level to platform_admin...');
    const { data: updated, error: updateError } = await supabase
        .from('profiles')
        .update({ privilege_level: 'platform_admin' })
        .eq('user_id', profile.user_id)
        .select()
        .single();

    if (updateError) {
        console.error('❌ Failed to update privilege_level!');
        console.error('   Error:', updateError.message);
        process.exit(1);
    }

    console.log('✅ Privilege level updated to: platform_admin');

    // Step 3: Create or update role assignment (if tables exist)
    console.log('\n📋 Step 3: Checking for role assignment system...');
    
    // Check if platform_roles table exists
    const { data: roles, error: rolesError } = await supabase
        .from('platform_roles')
        .select('id, role_name, privilege_level')
        .eq('role_name', 'platform_admin')
        .single();

    if (!rolesError && roles) {
        console.log('✅ platform_roles table found');
        console.log(`   Platform Admin Role ID: ${roles.id}`);

        // Create role assignment
        const { data: assignment, error: assignError } = await supabase
            .from('user_role_assignments')
            .upsert({
                user_id: profile.user_id,
                user_platform_id: profile.user_platform_id,
                platform_role_id: roles.id,
                is_active: true,
                assigned_at: new Date().toISOString(),
                assigned_by: profile.user_id
            }, {
                onConflict: 'user_id,platform_role_id'
            });

        if (assignError) {
            console.log('⚠️  Could not create role assignment (might not be critical)');
            console.log('   Error:', assignError.message);
        } else {
            console.log('✅ Role assignment created/updated');
        }
    } else {
        console.log('⚠️  platform_roles table not found or no platform_admin role exists');
        console.log('   Skipping role assignment (privilege_level is sufficient)');
    }

    // Step 4: Verify the changes
    console.log('\n📋 Step 4: Verifying super admin status...');
    const { data: verifyProfile, error: verifyError } = await supabase
        .from('profiles')
        .select('user_id, email, full_name, privilege_level, user_platform_id')
        .eq('email', email)
        .single();

    if (verifyProfile) {
        console.log('✅ Verification successful!\n');
        console.log('   User Details:');
        console.log(`   • Email: ${verifyProfile.email}`);
        console.log(`   • Name: ${verifyProfile.full_name}`);
        console.log(`   • User ID: ${verifyProfile.user_id}`);
        console.log(`   • Platform ID: ${verifyProfile.user_platform_id}`);
        console.log(`   • Privilege Level: ${verifyProfile.privilege_level}`);
    }

    console.log('\n============================================================');
    console.log('✅ SUPER ADMIN PRIVILEGES GRANTED SUCCESSFULLY!');
    console.log('============================================================\n');
    console.log('⚠️  IMPORTANT: User must log out and log back in for changes to take effect!\n');
}

// Get email from command line argument
const email = process.argv[2];

if (!email) {
    console.error('❌ Usage: node grant-super-admin.cjs <email>');
    console.error('   Example: node grant-super-admin.cjs john@example.com');
    process.exit(1);
}

if (!email.includes('@')) {
    console.error('❌ Invalid email address');
    process.exit(1);
}

grantSuperAdmin(email).catch(err => {
    console.error('\n❌ Unexpected error:', err);
    process.exit(1);
});
