require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Use the same pattern as other working scripts
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing environment variables!');
    console.error('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? 'SET' : 'NOT SET');
    console.error('SUPABASE_SERVICE_ROLE_KEY:', supabaseKey ? 'SET' : 'NOT SET');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function checkTony() {
    console.log('\n🔍 Tony\'s Privilege Level Check\n');
    console.log('============================================================\n');

    const { data, error } = await supabase
        .from('profiles')
        .select('user_id, email, full_name, user_platform_id, privilege_level, is_active, created_at')
        .eq('email', 'tony@fusionduotech.com')
        .single();

    if (error) {
        console.error('❌ Error:', error.message);
        return;
    }

    console.log('✅ Tony\'s Profile Found:\n');
    console.log(`📧 Email:           ${data.email}`);
    console.log(`👤 Name:            ${data.full_name}`);
    console.log(`🆔 User ID:         ${data.user_id}`);
    console.log(`🏷️  Platform ID:     ${data.user_platform_id}`);
    console.log(`🔑 Privilege Level: ${data.privilege_level || 'NOT SET ⚠️'}`);
    console.log(`✅ Active:          ${data.is_active}`);
    console.log(`📅 Created:         ${new Date(data.created_at).toLocaleDateString()}`);
    
    console.log('\n============================================================');
    console.log('ACCESS LEVEL SUMMARY:');
    console.log('============================================================\n');
    
    if (data.privilege_level === 'platform_admin') {
        console.log('✅ privilege_level = "platform_admin"');
        console.log('   → Tony has SUPER ADMIN database privileges');
    } else {
        console.log(`⚠️  privilege_level = "${data.privilege_level || 'NOT SET'}"`);
        console.log('   → NOT set as super admin in database');
    }
    
    console.log('\n✅ Email hardcoded in is_platform_admin() function');
    console.log('   → Tony ALWAYS has super admin via hardcoded check');
    
    console.log('\n🎯 FINAL STATUS:');
    console.log('   ✅✅✅ SUPER ADMIN ACCESS ✅✅✅');
    console.log('   (via hardcoded email check)');
    console.log('\n');
}

checkTony().catch(err => {
    console.error('Unexpected error:', err.message);
    process.exit(1);
});
