import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsaWF0IjoxNzUzNTUwMTMyLCJleHAiOjIwNjkxMjYxMzJ9.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function getActualColumns() {
    console.log('📋 Getting actual columns from entity_master_l01...\n');

    // First, let's see what columns exist by reading a record
    try {
        const { data: readResult } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'READ'
        });

        if (readResult && readResult.success && readResult.data.length > 0) {
            const sampleEntity = readResult.data[0];
            console.log('✅ Found sample entity with these columns:');
            
            const columns = Object.keys(sampleEntity);
            columns.sort();
            
            console.log('\n📊 All columns in entity_master_l01:');
            columns.forEach((col, index) => {
                const value = sampleEntity[col];
                const type = value === null ? 'null' : typeof value;
                console.log(`${index + 1}. ${col} (${type}): ${value}`);
            });

            console.log(`\n✅ Total columns: ${columns.length}`);
            
            // Group by common prefixes for analysis
            const textColumns = columns.filter(col => {
                const val = sampleEntity[col];
                return typeof val === 'string' && val !== null;
            });
            
            const uuidColumns = columns.filter(col => {
                const val = sampleEntity[col];
                return typeof val === 'string' && val && val.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
            });

            const dateColumns = columns.filter(col => col.includes('date') || col.includes('time') || col.includes('created') || col.includes('updated'));
            
            console.log(`\n🔍 Analysis:`);
            console.log(`- Text/String columns: ${textColumns.length}`);
            console.log(`- UUID columns: ${uuidColumns.length}`);
            console.log(`- Date-related columns: ${dateColumns.length}`);
            
            console.log('\n📝 UUID columns:', uuidColumns);
            console.log('📝 Date columns:', dateColumns);
        }
    } catch (err) {
        console.log('❌ Error:', err.message);
    }
}

getActualColumns().catch(console.error);