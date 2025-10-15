import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testIndividualColumns() {
    console.log('🔍 Testing individual columns for type errors...\n');

    // First get an entity to test with
    const { data: readResult } = await supabase.rpc('crud_entity_master_l01', {
        operation: 'READ'
    });

    if (!readResult || !readResult.success || !readResult.data || readResult.data.length === 0) {
        console.log('❌ No entities found to test with');
        return;
    }

    const testEntity = readResult.data[0];
    console.log(`✅ Using entity: ${testEntity.entity_name} (${testEntity.entity_id})\n`);

    // Test different column types individually
    const columnsToTest = [
        { name: 'entity_name', value: 'Test Name Update' },
        { name: 'display_name', value: 'Test Display Update' },
        { name: 'billing_email', value: 'test@example.com' },
        { name: 'vat_gst_number', value: 'GST123456789' },
        { name: 'entity_type', value: 'hospital' },
        { name: 'entity_platform_id', value: 'TEST123' },
        { name: 'organization_id', value: testEntity.organization_id }, // Use existing UUID
        { name: 'is_active', value: 'true' }
    ];

    for (const column of columnsToTest) {
        try {
            const { data: result, error } = await supabase.rpc('crud_entity_master_l01', {
                operation: 'TEST_COLUMN',
                p_entity_id: testEntity.entity_id,
                test_column: column.name,
                test_value: column.value
            });

            if (error) {
                console.log(`❌ ${column.name}: RPC Error - ${error.message}`);
            } else if (result && result.success) {
                console.log(`✅ ${column.name}: ${result.message}`);
            } else {
                console.log(`❌ ${column.name}: ${result?.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.log(`❌ ${column.name}: Exception - ${err.message}`);
        }
    }
}

testIndividualColumns().catch(console.error);