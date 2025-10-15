#!/usr/bin/env node
// Test with explicit UUID string conversion

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Testing with explicit string values only\n');

try {
    // Test with hardcoded UUID string (not from database query)
    const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6'; // Known entity
    
    console.log('🔄 Testing update with string UUID...');
    
    const updateResult = await supabase.rpc('crud_entity_master_l01', {
        operation: 'UPDATE',
        p_entity_id: testEntityId, // String UUID
        p_entity_name: 'String UUID Test',
        p_display_name: 'String Display Name',
        p_billing_email: 'string-uuid@example.com',
        p_vat_gst_number: 'STRING-UUID-123'
    });
    
    console.log('String UUID result:', JSON.stringify(updateResult.data, null, 2));
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);