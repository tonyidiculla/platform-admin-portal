import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testFrontendCompatibleCrud() {
    console.log('🧪 Testing frontend-compatible CRUD function...\n');

    const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';

    // Test UPDATE with the same parameters the frontend is sending
    console.log('🔄 Testing UPDATE with frontend parameters...');
    try {
        const { data: updateResult, error: updateError } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_address: 'Updated address',
            p_billing_email: 'billing@updated.com',
            p_city: 'Updated City',
            p_contact_person: 'Tony Idiculla',
            p_country: 'Updated Country',
            p_currency: 'INR',
            p_description: 'Test description',
            p_email: 'test@updated.com',
            p_entity_name: 'Updated Organization Name',
            p_entity_type: 'organization',
            p_is_active: 'active',
            p_language: 'English',
            p_notes: 'Simple test update',
            p_phone: '+1234567890',
            p_postal_code: '12345',
            p_state: 'Updated State',
            p_vat_gst_number: 'VAT999888777',
            p_website: 'https://updated.com'
        });

        if (updateError) {
            console.log('❌ UPDATE failed:', updateError.message);
        } else if (updateResult && updateResult.success) {
            console.log('✅ UPDATE successful!');
            console.log('Updated entity name:', updateResult.data.entity_name);
            console.log('Billing email:', updateResult.data.billing_email);
            console.log('VAT/GST number:', updateResult.data.vat_gst_number);
            console.log('Contact person:', updateResult.data.contact_person);
            console.log('Currency:', updateResult.data.currency);
            console.log('Status:', updateResult.data.is_active);
        } else {
            console.log('❌ UPDATE failed:', updateResult?.message || 'Unknown error');
        }
    } catch (err) {
        console.log('❌ UPDATE exception:', err.message);
    }

    // Test READ to verify update
    console.log('\n📖 Testing READ to verify update...');
    try {
        const { data: readResult, error: readError } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'READ',
            p_entity_id: testEntityId
        });

        if (readError) {
            console.log('❌ READ failed:', readError.message);
        } else if (readResult && readResult.success) {
            console.log('✅ READ successful!');
            const entity = readResult.data;
            console.log('Entity details:');
            console.log('- Name:', entity.entity_name);
            console.log('- Display name:', entity.display_name);
            console.log('- Billing email:', entity.billing_email);
            console.log('- VAT/GST:', entity.vat_gst_number);
            console.log('- Contact person:', entity.contact_person);
            console.log('- Currency:', entity.currency);
            console.log('- Language:', entity.language);
            console.log('- Status:', entity.is_active);
            console.log('- Address:', entity.address);
            console.log('- City:', entity.city);
            console.log('- Phone:', entity.phone);
        } else {
            console.log('❌ READ failed:', readResult?.message || 'Unknown error');
        }
    } catch (err) {
        console.log('❌ READ exception:', err.message);
    }

    console.log('\n🎉 Frontend compatibility test complete!');
}

testFrontendCompatibleCrud().catch(console.error);