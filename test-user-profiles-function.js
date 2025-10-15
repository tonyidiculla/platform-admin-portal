import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsaWF0IjoxNzUzNTUwMTMyLCJleHAiOjIwNjkxMjYxMzJ9.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testUserProfilesFunction() {
    console.log('🧪 Testing user profiles function...\n');

    try {
        const { data, error } = await supabase.rpc('get_user_profiles_for_assignment');

        if (error) {
            console.log('❌ Function error:', error.message);
        } else {
            console.log('✅ Function successful:', data.success);
            if (data.success) {
                const profiles = data.data;
                console.log(`📊 Found ${profiles.length} active user profiles`);
                
                if (profiles.length > 0) {
                    console.log('\n📋 Sample profiles:');
                    console.table(profiles.slice(0, 5));
                    
                    console.log('\n🔍 Profile structure:');
                    console.log('Available fields:', Object.keys(profiles[0]));
                }
            } else {
                console.log('❌ Function error:', data.error);
            }
        }
    } catch (err) {
        console.log('❌ Exception:', err.message);
    }

    console.log('\n🎉 User profiles function test complete!');
}

testUserProfilesFunction().catch(console.error);