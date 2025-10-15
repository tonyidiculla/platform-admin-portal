import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function findUserTables() {
    console.log('🔍 Finding user-related tables...\n');

    // Try to find tables that might contain user information
    try {
        const { data: tablesResult } = await supabase.rpc('sql', {
            query: `
                SELECT 
                    schemaname,
                    tablename,
                    tableowner
                FROM pg_tables 
                WHERE schemaname IN ('public', 'global', 'auth')
                    AND (tablename LIKE '%user%' OR tablename LIKE '%profile%' OR tablename LIKE '%admin%')
                ORDER BY schemaname, tablename;
            `
        });

        if (tablesResult && tablesResult.length > 0) {
            console.log('📋 Found user-related tables:');
            console.table(tablesResult);
        } else {
            console.log('❌ No user-related tables found');
        }
    } catch (err) {
        console.log('❌ Error finding tables:', err.message);
    }

    // Check all global schema tables
    console.log('\n📋 All global schema tables:');
    try {
        const { data: globalTables } = await supabase.rpc('sql', {
            query: `
                SELECT tablename
                FROM pg_tables 
                WHERE schemaname = 'global'
                ORDER BY tablename;
            `
        });

        if (globalTables && globalTables.length > 0) {
            console.log('✅ Global tables found:');
            globalTables.forEach(table => console.log(`- ${table.tablename}`));
        }
    } catch (err) {
        console.log('❌ Error getting global tables:', err.message);
    }

    // Look for platform admin or user management tables
    console.log('\n🔍 Looking for platform admin tables...');
    try {
        const { data: adminTables } = await supabase.rpc('sql', {
            query: `
                SELECT 
                    schemaname,
                    tablename
                FROM pg_tables 
                WHERE tablename LIKE '%platform%' OR tablename LIKE '%admin%'
                ORDER BY schemaname, tablename;
            `
        });

        if (adminTables && adminTables.length > 0) {
            console.log('✅ Platform/admin tables found:');
            console.table(adminTables);
        }
    } catch (err) {
        console.log('❌ Error finding admin tables:', err.message);
    }
}

findUserTables().catch(console.error);