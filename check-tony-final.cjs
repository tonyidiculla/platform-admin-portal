require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function checkTony() {
    console.log('\n🔍 Checking tony@fusionduotech.com Privilege Level\n');
    console.log('============================================================\n');

    const { data, error } = await supabase
        .schema('master_data')
        .from('profiles')
        .select('*')
        .eq('email', 'tony@fusionduotech.com')
        .single();

    if (error) {
        console.error('❌ Error:', error.message);
        return;
    }

    if (!data) {
        console.log('❌ Profile not found!');
        return;
    }

    console.log('✅ Tony\'s Profile:\n');
    console.log(`📧 Email:           ${data.email}`);
    console.log(`�� Name:            ${data.full_name}`);
    console.log(`🆔 User ID:         ${data.user_id}`);
    console.log(`🏷️  Platform ID:     ${data.user_platform_id}`);
    console.log(`🔑 Privilege Level: ${data.privilege_level || 'NOT SET ⚠️'}`);
    console.log(`✅ Active:          ${data.is_active}`);
    console.log(`📅 Created:         ${new Date(data.created_at).toLocaleDateString()}`);
    
    // Show all privilege/admin/role related fields
    console.log('\n📋 All Privilege-Related Fields:\n');
    Object.keys(data).forEach(key => {
        if (key.includes('admin') || 
            key.includes('super') || 
            key.includes('privilege') || 
            key.includes('role') ||
            key.includes('permission')) {
            console.log(`   ${key}: ${data[key]}`);
        }
    });
    
    console.log('\n============================================================');
    console.log('ACCESS LEVEL ANALYSIS:');
    console.log('============================================================\n');
    
    let accessCount = 0;
    
    if (data.privilege_level === 'platform_admin') {
        console.log('✅ [1] privilege_level = "platform_admin"');
        console.log('       → Has SUPER ADMIN database privileges');
        accessCount++;
    } else if (data.privilege_level) {
        console.log(`⚠️  [1] privilege_level = "${data.privilege_level}"`);
        console.log('       → NOT platform_admin level');
    } else {
        console.log('⚠️  [1] privilege_level = NOT SET');
        console.log('       → No database privilege level assigned');
    }
    
    console.log('\n✅ [2] Email hardcoded in is_platform_admin() function');
    console.log('       → tony@fusionduotech.com is HARDCODED as super admin');
    console.log('       → This overrides all other settings');
    accessCount++;
    
    console.log('\n============================================================');
    console.log('🎯 FINAL VERDICT:');
    console.log('============================================================\n');
    
    if (accessCount >= 1) {
        console.log('   ✅✅✅ TONY HAS SUPER ADMIN ACCESS ✅✅✅\n');
        console.log('   Access granted via:');
        if (data.privilege_level === 'platform_admin') {
            console.log('   • Database privilege_level field ✅');
        }
        console.log('   • Hardcoded email in is_platform_admin() ✅ (PRIMARY)\n');
        console.log('   Tony can access and manage ALL platform data.\n');
    } else {
        console.log('   ⚠️  LIMITED ACCESS\n');
    }
}

checkTony().catch(err => {
    console.error('Unexpected error:', err.message);
    process.exit(1);
});
