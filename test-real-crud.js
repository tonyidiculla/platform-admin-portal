#!/usr/bin/env node
// Test CRUD function with real data

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Testing CRUD function with real entities\n');

// First, let's read existing entities
console.log('📖 Reading existing entities...');
try {
    const result = await supabase.rpc('crud_entity_master_l01', {
        operation: 'READ',
        limit_count: 5
    });
    
    if (result.data?.success && result.data?.data?.length > 0) {
        const entity = result.data.data[0];
        console.log('✅ Found entity:', entity.entity_name, entity.entity_id);
        
        // Now test updating this real entity
        console.log('\n🔄 Testing update on real entity...');
        
        const updateResult = await supabase.rpc('crud_entity_master_l01', {
            operation: 'UPDATE',
            p_entity_id: entity.entity_id,
            p_entity_name: entity.entity_name + ' (Updated)',
            p_billing_email: 'updated-billing@example.com',
            p_vat_gst_number: 'VAT-UPDATED-123'
        });
        
        if (updateResult.data?.success) {
            console.log('✅ Update successful!');
            console.log('Updated entity:', updateResult.data.data.entity_name);
            console.log('Billing email:', updateResult.data.data.billing_email);
            console.log('VAT/GST:', updateResult.data.data.vat_gst_number);
        } else {
            console.log('❌ Update failed:', updateResult.data?.message);
        }
        
    } else {
        console.log('❌ No entities found or error:', result.data?.message);
    }
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);