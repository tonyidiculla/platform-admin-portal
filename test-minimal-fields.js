#!/usr/bin/env node
// Test with absolute minimal fields to isolate the type mismatch

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Testing with absolute minimal fields\n');

const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';

const tests = [
    {
        name: 'Test 1: Only entity_name',
        params: {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_entity_name: 'Basic Test 1'
        }
    },
    {
        name: 'Test 2: Add billing_email',
        params: {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_entity_name: 'Basic Test 2',
            p_billing_email: 'basic2@example.com'
        }
    },
    {
        name: 'Test 3: Add vat_gst_number',
        params: {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_entity_name: 'Basic Test 3',
            p_billing_email: 'basic3@example.com',
            p_vat_gst_number: 'BASIC-3-VAT'
        }
    }
];

for (const test of tests) {
    try {
        console.log(`${test.name}:`);
        
        const result = await supabase.rpc('crud_entity_master_l01', test.params);
        
        if (result.error) {
            console.log('❌ Error:', result.error.message);
            console.log('Full error details:', JSON.stringify(result.error, null, 2));
            break; // Stop at the first error to identify which field causes it
        } else if (result.data?.success) {
            console.log('✅ Success!');
        } else {
            console.log('⚠️  Unexpected response:', JSON.stringify(result.data, null, 2));
        }
        
    } catch (error) {
        console.log('❌ Exception:', error.message);
        break;
    }
    
    console.log('');
}

process.exit(0);