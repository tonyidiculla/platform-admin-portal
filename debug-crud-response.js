#!/usr/bin/env node
// Debug the CRUD function response

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Debugging CRUD function response\n');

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
            p_entity_name: entity.entity_name + ' (Test Update)',
            p_description: 'Test description update'
        });
        
        console.log('Full update result:', JSON.stringify(updateResult, null, 2));
        
    } else {
        console.log('❌ No entities found or error:', result.data?.message);
        console.log('Full result:', JSON.stringify(result, null, 2));
    }
    
} catch (error) {
    console.log('❌ Error:', error.message);
    console.log('Stack:', error.stack);
}

process.exit(0);