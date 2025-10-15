#!/usr/bin/env node
// Test the final comprehensive CRUD function

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🎯 Testing final comprehensive CRUD function\n');

try {
    // First, get an entity
    const readResult = await supabase.rpc('crud_entity_master_l01', {
        operation: 'READ',
        limit_count: 1
    });
    
    if (readResult.data?.success && readResult.data?.data?.length > 0) {
        const entity = readResult.data.data[0];
        console.log('✅ Found entity:', entity.entity_name, entity.entity_id);
        
        // Test comprehensive update with all important fields
        console.log('\n🔄 Testing comprehensive update...');
        
        const updateResult = await supabase.rpc('crud_entity_master_l01', {
            operation: 'UPDATE',
            p_entity_id: entity.entity_id,
            p_entity_name: entity.entity_name + ' (Final Test)',
            p_display_name: 'Final Test Display Name',
            p_description: 'This is a final comprehensive test',
            p_address: '123 Final Test Street',
            p_city: 'Test City',
            p_state: 'Test State',
            p_postal_code: '12345',
            p_country: 'IN',
            p_phone: '+91-123-456-7890',
            p_email: 'final-test@example.com',
            p_billing_email: 'billing-final@example.com',
            p_vat_gst_number: 'VAT-FINAL-123456',
            p_business_registration_number: 'REG-FINAL-789',
            p_website: 'https://final-test.com',
            p_contact_person: 'Final Test Contact',
            p_currency: 'INR',
            p_language: 'English',
            p_notes: 'Final comprehensive test notes',
            p_primary_color: '#1a73e8',
            p_secondary_color: '#34a853',
            p_accent_color: '#ea4335'
        });
        
        if (updateResult.data?.success) {
            console.log('✅ Comprehensive update successful!');
            console.log('Entity Name:', updateResult.data.data.entity_name);
            console.log('Display Name:', updateResult.data.data.display_name);
            console.log('Billing Email:', updateResult.data.data.billing_email);
            console.log('VAT/GST Number:', updateResult.data.data.vat_gst_number);
            console.log('Business Reg Number:', updateResult.data.data.business_registration_number);
            console.log('Address:', updateResult.data.data.address);
            console.log('Contact Person:', updateResult.data.data.contact_person);
            console.log('Updated At:', updateResult.data.data.updated_at);
        } else {
            console.log('❌ Update failed:', updateResult.data?.message);
            console.log('Full error:', JSON.stringify(updateResult, null, 2));
        }
        
    } else {
        console.log('❌ No entities found:', readResult.data?.message);
    }
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);