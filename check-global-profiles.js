import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function checkGlobalProfiles() {
    console.log('🔍 Checking global.profiles table...\n');

    try {
        // Test direct query to global.profiles
        const { data, error } = await supabase
            .from('global.profiles')
            .select('*')
            .limit(5);

        if (error) {
            console.log('❌ Direct query error:', error.message);
            
            // If direct query fails, try with RPC
            console.log('🔄 Trying with RPC query...');
            const { data: rpcData, error: rpcError } = await supabase.rpc('sql', {
                query: 'SELECT * FROM global.profiles LIMIT 5;'
            });
            
            if (rpcError) {
                console.log('❌ RPC query also failed:', rpcError.message);
                
                // Check if table exists
                console.log('🔍 Checking if table exists...');
                const { data: tableCheck, error: tableError } = await supabase.rpc('sql', {
                    query: `
                        SELECT EXISTS (
                            SELECT FROM information_schema.tables 
                            WHERE table_schema = 'global' 
                            AND table_name = 'profiles'
                        ) as table_exists;
                    `
                });
                
                if (!tableError && tableCheck) {
                    console.log('📋 Table exists check:', tableCheck[0]?.table_exists ? 'YES' : 'NO');
                    
                    if (tableCheck[0]?.table_exists) {
                        // Get table structure
                        const { data: structure } = await supabase.rpc('sql', {
                            query: `
                                SELECT column_name, data_type, is_nullable
                                FROM information_schema.columns 
                                WHERE table_schema = 'global' AND table_name = 'profiles'
                                ORDER BY ordinal_position;
                            `
                        });
                        
                        if (structure) {
                            console.log('📊 Table structure:');
                            console.table(structure);
                        }
                    }
                }
            } else {
                console.log('✅ RPC query successful:');
                console.table(rpcData);
            }
        } else {
            console.log('✅ Direct query successful:');
            console.log(`Found ${data.length} records`);
            if (data.length > 0) {
                console.table(data);
                
                // Show available columns
                console.log('\n📋 Available columns:');
                console.log(Object.keys(data[0]).sort());
            }
        }
    } catch (err) {
        console.log('❌ Exception:', err.message);
    }
}

checkGlobalProfiles().catch(console.error);