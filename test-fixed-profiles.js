import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testFixedProfiles() {
    console.log('🧪 Testing fixed profiles access...\n');

    // Test the profiles access function
    console.log('🔧 Testing profiles access function...');
    try {
        const { data, error } = await supabase.rpc('test_profiles_access');

        if (error) {
            console.log('❌ Function error:', error.message);
        } else {
            console.log('✅ Function result:', data);
        }
    } catch (err) {
        console.log('❌ Function exception:', err.message);
    }

    // Now test direct access to global.profiles
    console.log('\n📖 Testing direct access to global.profiles...');
    try {
        const { data, error } = await supabase
            .from('global.profiles')
            .select('*')
            .limit(5);

        if (error) {
            console.log('❌ Direct access error:', error.message);
        } else {
            console.log('✅ Direct access successful:', data?.length || 0, 'records');
            if (data && data.length > 0) {
                console.table(data);
                console.log('\n📋 Available columns:', Object.keys(data[0]).sort());
            } else {
                console.log('💡 Table exists but is empty. Creating a sample user...');
                
                // Create a sample profile for testing
                const sampleProfile = {
                    user_id: crypto.randomUUID(),
                    email: 'admin@platform.com',
                    first_name: 'Platform',
                    last_name: 'Admin',
                    is_active: 'active'
                };
                
                const { data: insertData, error: insertError } = await supabase
                    .from('global.profiles')
                    .insert([sampleProfile])
                    .select();
                
                if (insertError) {
                    console.log('❌ Sample insert error:', insertError.message);
                } else {
                    console.log('✅ Sample profile created:', insertData);
                }
            }
        }
    } catch (err) {
        console.log('❌ Direct access exception:', err.message);
    }

    console.log('\n🎉 Profiles testing complete!');
}

testFixedProfiles().catch(console.error);