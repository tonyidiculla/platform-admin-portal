#!/usr/bin/env node
// Test the corrected CRUD function with proper UUID types

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🧪 Testing CRUD function with corrected UUID types\n');

// Test 1: Minimal update with UUIDs properly typed
console.log('Test 1: Minimal update with UUID types');
try {
    const result = await supabase.rpc('crud_entity_master_l01', {
        operation: 'UPDATE',
        p_entity_id: '550e8400-e29b-41d4-a716-446655440000', // UUID
        p_entity_name: 'Test Update',
        p_assigned_manager_id: '550e8400-e29b-41d4-a716-446655440001' // UUID
    });
    
    console.log('✅ Success:', JSON.stringify(result.data, null, 2));
} catch (error) {
    console.log('❌ Error:', error.message);
}

console.log('\n' + '='.repeat(50) + '\n');

// Test 2: Update with all UUID fields
console.log('Test 2: Update with all UUID fields');
try {
    const result = await supabase.rpc('crud_entity_master_l01', {
        operation: 'UPDATE',
        p_entity_id: '550e8400-e29b-41d4-a716-446655440000', // UUID
        p_organization_id: '550e8400-e29b-41d4-a716-446655440002', // UUID
        p_assigned_manager_id: '550e8400-e29b-41d4-a716-446655440003', // UUID
        p_created_by: '550e8400-e29b-41d4-a716-446655440004', // UUID
        p_updated_by: '550e8400-e29b-41d4-a716-446655440005', // UUID
        p_entity_name: 'Test UUID Update'
    });
    
    console.log('✅ Success:', JSON.stringify(result.data, null, 2));
} catch (error) {
    console.log('❌ Error:', error.message);
}

console.log('\n' + '='.repeat(50) + '\n');

// Test 3: Frontend-like update (what the actual app would send)
console.log('Test 3: Frontend-like update');
try {
    const result = await supabase.rpc('crud_entity_master_l01', {
        operation: 'UPDATE',
        p_entity_id: '550e8400-e29b-41d4-a716-446655440000',
        p_entity_name: 'Updated Organization Name',
        p_display_name: 'Updated Display Name',
        p_description: 'Updated description',
        p_address: '123 Updated Street',
        p_city: 'Updated City',
        p_email: 'updated@example.com',
        p_billing_email: 'billing@example.com',
        p_vat_gst_number: 'VAT123456789',
        p_phone: '+1-234-567-8900'
    });
    
    console.log('✅ Success:', JSON.stringify(result.data, null, 2));
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);