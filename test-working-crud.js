import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testWorkingCrud() {
    console.log('🧪 Testing the working CRUD function...\n');

    // 1. Test READ operation
    console.log('📖 Testing READ operation...');
    try {
        const { data: readResult, error: readError } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'READ'
        });

        if (readError) {
            console.log('❌ READ failed:', readError.message);
            return;
        }

        if (readResult && readResult.success) {
            console.log('✅ READ successful');
            const entities = readResult.data;
            console.log(`Found ${entities.length} entities`);
            if (entities.length > 0) {
                console.log('Sample entity:', entities[0].entity_name, entities[0].entity_id);
            }
        }
    } catch (err) {
        console.log('❌ READ exception:', err.message);
        return;
    }

    // 2. Test UPDATE operation with valid is_active values
    console.log('\n🔄 Testing UPDATE operation...');
    const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';
    
    try {
        // Test with valid is_active status
        const { data: updateResult, error: updateError } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_billing_email: 'billing@test.com',
            p_vat_gst_number: 'GST123456789',
            p_is_active: 'active', // Use valid status value
            p_display_name: 'Updated Display Name'
        });

        if (updateError) {
            console.log('❌ UPDATE failed:', updateError.message);
        } else if (updateResult && updateResult.success) {
            console.log('✅ UPDATE successful');
            console.log('Updated entity:', updateResult.data.entity_name);
            console.log('Billing email:', updateResult.data.billing_email);
            console.log('VAT/GST number:', updateResult.data.vat_gst_number);
            console.log('Status:', updateResult.data.is_active);
        } else {
            console.log('❌ UPDATE failed:', updateResult?.message || 'Unknown error');
        }
    } catch (err) {
        console.log('❌ UPDATE exception:', err.message);
    }

    // 3. Test UPDATE with different status values
    console.log('\n🔄 Testing different status values...');
    const statusValues = ['inactive', 'pending', 'suspended'];
    
    for (const status of statusValues) {
        try {
            const { data: statusResult, error: statusError } = await supabase.rpc('crud_entity_master_l01', {
                operation: 'UPDATE',
                p_entity_id: testEntityId,
                p_is_active: status
            });

            if (statusError) {
                console.log(`❌ Status ${status} failed:`, statusError.message);
            } else if (statusResult && statusResult.success) {
                console.log(`✅ Status ${status} successful`);
            } else {
                console.log(`❌ Status ${status} failed:`, statusResult?.message || 'Unknown error');
            }
        } catch (err) {
            console.log(`❌ Status ${status} exception:`, err.message);
        }
    }

    // 4. Test CREATE operation
    console.log('\n➕ Testing CREATE operation...');
    try {
        const { data: createResult, error: createError } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'CREATE',
            p_entity_name: 'Test Hospital 2',
            p_display_name: 'Test Hospital 2 Display',
            p_entity_type: 'hospital',
            p_organization_id: '639e9d01-756f-4776-80ed-075e5cedefb6', // Use existing org ID
            p_billing_email: 'billing@testhospital2.com',
            p_vat_gst_number: 'GST987654321',
            p_is_active: 'active'
        });

        if (createError) {
            console.log('❌ CREATE failed:', createError.message);
        } else if (createResult && createResult.success) {
            console.log('✅ CREATE successful');
            console.log('New entity:', createResult.data.entity_name);
            console.log('Platform ID:', createResult.data.entity_platform_id);
        } else {
            console.log('❌ CREATE failed:', createResult?.message || 'Unknown error');
        }
    } catch (err) {
        console.log('❌ CREATE exception:', err.message);
    }

    console.log('\n🎉 CRUD function testing complete!');
}

testWorkingCrud().catch(console.error);