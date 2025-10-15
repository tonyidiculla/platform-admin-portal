import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function checkUserProfiles() {
    console.log('🔍 Checking user profiles tables...\n');

    // Try global.profiles
    console.log('📋 Checking global.profiles...');
    try {
        const { data: globalProfiles, error: globalError } = await supabase
            .from('global.profiles')
            .select('user_id, first_name, last_name, email, is_active')
            .limit(5);

        if (globalError) {
            console.log('❌ global.profiles error:', globalError.message);
        } else {
            console.log('✅ global.profiles found:', globalProfiles?.length || 0, 'records');
            if (globalProfiles && globalProfiles.length > 0) {
                console.table(globalProfiles);
            }
        }
    } catch (err) {
        console.log('❌ global.profiles exception:', err.message);
    }

    // Try profiles
    console.log('\n📋 Checking profiles...');
    try {
        const { data: profiles, error: profilesError } = await supabase
            .from('profiles')
            .select('user_id, first_name, last_name, email, is_active')
            .limit(5);

        if (profilesError) {
            console.log('❌ profiles error:', profilesError.message);
        } else {
            console.log('✅ profiles found:', profiles?.length || 0, 'records');
            if (profiles && profiles.length > 0) {
                console.table(profiles);
            }
        }
    } catch (err) {
        console.log('❌ profiles exception:', err.message);
    }

    // Try auth.users
    console.log('\n📋 Checking auth.users...');
    try {
        const { data: authUsers, error: authError } = await supabase
            .from('auth.users')
            .select('id, email, created_at')
            .limit(5);

        if (authError) {
            console.log('❌ auth.users error:', authError.message);
        } else {
            console.log('✅ auth.users found:', authUsers?.length || 0, 'records');
            if (authUsers && authUsers.length > 0) {
                console.table(authUsers);
            }
        }
    } catch (err) {
        console.log('❌ auth.users exception:', err.message);
    }

    // Check what current user we get
    console.log('\n👤 Checking current user...');
    try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
            console.log('❌ Current user error:', userError.message);
        } else if (user) {
            console.log('✅ Current user:', {
                id: user.id,
                email: user.email,
                created_at: user.created_at
            });
        } else {
            console.log('⚠️ No current user found');
        }
    } catch (err) {
        console.log('❌ Current user exception:', err.message);
    }
}

checkUserProfiles().catch(console.error);