#!/usr/bin/env node
// Test the minimal CRUD function

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🧪 Testing minimal CRUD function\n');

try {
    // First, get an entity
    const readResult = await supabase.rpc('crud_entity_master_l01_minimal', {
        operation: 'READ'
    });
    
    if (readResult.data?.success && readResult.data?.data?.length > 0) {
        const entity = readResult.data.data[0];
        console.log('✅ Found entity:', entity.entity_name, entity.entity_id);
        
        // Test update
        console.log('\n🔄 Testing minimal update...');
        
        const updateResult = await supabase.rpc('crud_entity_master_l01_minimal', {
            operation: 'UPDATE',
            p_entity_id: entity.entity_id,
            p_entity_name: entity.entity_name + ' (Minimal Test)',
            p_billing_email: 'minimal-test@example.com',
            p_vat_gst_number: 'VAT-MINIMAL-123'
        });
        
        console.log('Update result:', JSON.stringify(updateResult.data, null, 2));
        
    } else {
        console.log('❌ No entities found:', readResult.data?.message);
        console.log('Full result:', JSON.stringify(readResult, null, 2));
    }
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);