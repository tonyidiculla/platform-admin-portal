import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testProfilesTable() {
    console.log('🧪 Testing global.profiles table...\n');

    // Test reading from profiles table
    console.log('📖 Testing read from global.profiles...');
    try {
        const { data, error } = await supabase
            .from('global.profiles')
            .select('*')
            .limit(5);

        if (error) {
            console.log('❌ Read error:', error.message);
        } else {
            console.log('✅ Read successful:', data?.length || 0, 'records');
            if (data && data.length > 0) {
                console.table(data);
            }
        }
    } catch (err) {
        console.log('❌ Read exception:', err.message);
    }

    // Test creating a sample profile
    console.log('\n➕ Testing profile creation...');
    const testUser = {
        user_id: '11111111-2222-3333-4444-555555555555',
        email: 'test@example.com',
        first_name: 'Test',
        last_name: 'User'
    };

    try {
        const { data: insertData, error: insertError } = await supabase
            .from('global.profiles')
            .insert([testUser])
            .select();

        if (insertError) {
            console.log('❌ Insert error:', insertError.message);
        } else {
            console.log('✅ Insert successful:', insertData);
            
            // Clean up - delete the test record
            await supabase
                .from('global.profiles')
                .delete()
                .eq('user_id', testUser.user_id);
        }
    } catch (err) {
        console.log('❌ Insert exception:', err.message);
    }

    // Test the get_or_create function
    console.log('\n🔧 Testing get_or_create_user_profile function...');
    try {
        const { data: funcData, error: funcError } = await supabase.rpc('get_or_create_user_profile', {
            p_user_id: testUser.user_id,
            p_email: testUser.email
        });

        if (funcError) {
            console.log('❌ Function error:', funcError.message);
        } else {
            console.log('✅ Function successful:', funcData);
            
            // Clean up
            await supabase
                .from('global.profiles')
                .delete()
                .eq('user_id', testUser.user_id);
        }
    } catch (err) {
        console.log('❌ Function exception:', err.message);
    }

    console.log('\n🎉 Profile table testing complete!');
}

testProfilesTable().catch(console.error);