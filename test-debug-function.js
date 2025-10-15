#!/usr/bin/env node
// Test the debug function directly

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Testing debug function\n');

const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';

try {
    // Test READ
    console.log('Testing READ...');
    const readResult = await supabase.rpc('crud_entity_master_l01', {
        operation: 'READ'
    });
    
    if (readResult.error) {
        console.log('❌ READ error:', readResult.error.message);
    } else {
        console.log('✅ READ success');
    }
    
    // Test UPDATE with only updated_at
    console.log('\nTesting UPDATE with only updated_at...');
    const updateResult = await supabase.rpc('crud_entity_master_l01', {
        operation: 'UPDATE',
        p_entity_id: testEntityId
    });
    
    if (updateResult.error) {
        console.log('❌ UPDATE error:', updateResult.error.message);
    } else {
        console.log('✅ UPDATE result:', updateResult.data?.message);
    }
    
} catch (error) {
    console.log('❌ Exception:', error.message);
}

process.exit(0);