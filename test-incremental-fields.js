#!/usr/bin/env node
// Test incrementally adding fields to find the problematic one

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Testing incremental field addition\n');

const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';

const tests = [
    {
        name: 'Base text fields',
        params: {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_entity_name: 'Incremental Test 1',
            p_billing_email: 'test1@example.com'
        }
    },
    {
        name: 'Add address fields',
        params: {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_entity_name: 'Incremental Test 2',
            p_billing_email: 'test2@example.com',
            p_address: '123 Test Street',
            p_city: 'Test City',
            p_state: 'Test State'
        }
    },
    {
        name: 'Add color fields',
        params: {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_entity_name: 'Incremental Test 3',
            p_billing_email: 'test3@example.com',
            p_primary_color: '#1a73e8',
            p_secondary_color: '#34a853',
            p_accent_color: '#ea4335'
        }
    },
    {
        name: 'Add phone and website',
        params: {
            operation: 'UPDATE',
            p_entity_id: testEntityId,
            p_entity_name: 'Incremental Test 4',
            p_billing_email: 'test4@example.com',
            p_phone: '+91-123-456-7890',
            p_website: 'https://test.com',
            p_contact_person: 'Test Contact'
        }
    }
];

for (const test of tests) {
    try {
        console.log(`Testing: ${test.name}`);
        
        const result = await supabase.rpc('crud_entity_master_l01', test.params);
        
        if (result.data?.success) {
            console.log('✅ Success');
        } else if (result.error) {
            console.log('❌ Error:', result.error.message);
            break; // Stop at first error
        } else {
            console.log('⚠️  No data returned');
        }
        
    } catch (error) {
        console.log('❌ Exception:', error.message);
        break;
    }
    
    console.log('');
}

process.exit(0);