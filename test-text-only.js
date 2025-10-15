#!/usr/bin/env node
// Test with only text fields to isolate the issue

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Testing with only safe text fields\n');

try {
    // Get an entity
    const readResult = await supabase.rpc('crud_entity_master_l01', {
        operation: 'READ',
        limit_count: 1
    });
    
    if (readResult.data?.success && readResult.data?.data?.length > 0) {
        const entity = readResult.data.data[0];
        console.log('✅ Found entity:', entity.entity_name, entity.entity_id);
        
        // Test with only text fields (no UUIDs, BOOLEANs, DATEs, etc.)
        console.log('\n🔄 Testing text-only update...');
        
        const updateResult = await supabase.rpc('crud_entity_master_l01', {
            operation: 'UPDATE',
            p_entity_id: entity.entity_id,
            p_entity_name: 'Text Only Test',
            p_display_name: 'Text Only Display',
            p_description: 'Text only description',
            p_billing_email: 'text-only@example.com',
            p_vat_gst_number: 'TEXT-ONLY-123'
        });
        
        console.log('Text-only result:', JSON.stringify(updateResult.data, null, 2));
        
    } else {
        console.log('❌ No entities found');
    }
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);