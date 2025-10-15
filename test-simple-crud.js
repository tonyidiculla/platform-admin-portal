import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testSimpleCrud() {
    console.log('🧪 Testing the simple CRUD function...\n');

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
                console.log('Sample entity columns:');
                console.log(Object.keys(entities[0]).sort());
            }
        }
    } catch (err) {
        console.log('❌ READ exception:', err.message);
        return;
    }

    // 2. Test UPDATE operation
    console.log('\n🔄 Testing UPDATE operation...');
    const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';
    
    try {
        const { data: updateResult, error: updateError } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_billing_email: 'updated@billing.com',
            p_vat_gst_number: 'VAT999888777',
            p_is_active: 'active'
        });

        if (updateError) {
            console.log('❌ UPDATE failed:', updateError.message);
        } else if (updateResult && updateResult.success) {
            console.log('✅ UPDATE successful!');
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

    // 3. Test different status changes
    console.log('\n🔄 Testing status changes...');
    const statuses = ['inactive', 'pending', 'suspended', 'active'];
    
    for (const status of statuses) {
        try {
            const { data: statusResult, error: statusError } = await supabase.rpc('crud_entity_master_l01', {
                operation: 'UPDATE',
                p_entity_id: testEntityId,
                p_is_active: status
            });

            if (statusError) {
                console.log(`❌ Status ${status}:`, statusError.message);
            } else if (statusResult && statusResult.success) {
                console.log(`✅ Status ${status}: SUCCESS`);
            } else {
                console.log(`❌ Status ${status}:`, statusResult?.message || 'Unknown error');
            }
        } catch (err) {
            console.log(`❌ Status ${status} exception:`, err.message);
        }
    }

    console.log('\n🎉 All operations tested!');
}

testSimpleCrud().catch(console.error);