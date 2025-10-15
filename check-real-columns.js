#!/usr/bin/env node
// Check what columns actually exist by examining real data

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Checking actual columns from real data\n');

try {
    // Get a sample record to see what columns actually exist
    const { data, error } = await supabase.rpc('crud_entity_master_l01_minimal', {
        operation: 'READ',
        limit_count: 1
    });
    
    if (error) {
        console.log('❌ Error:', error.message);
    } else if (data?.success && data?.data?.length > 0) {
        const entity = data.data[0];
        console.log('✅ Actual columns in the table:');
        Object.keys(entity).forEach(key => {
            const value = entity[key];
            const type = typeof value;
            const isNull = value === null;
            console.log(`  ${key}: ${type} ${isNull ? '(null)' : `(${type === 'string' ? 'text' : type})`}`);
        });
        
        console.log('\n🔍 UUID-type columns (based on format):');
        Object.entries(entity).forEach(([key, value]) => {
            if (typeof value === 'string' && value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)) {
                console.log(`  ${key}: ${value} (UUID format)`);
            }
        });
        
    } else {
        console.log('❌ No data found');
    }
    
} catch (error) {
    console.log('❌ Exception:', error.message);
}

process.exit(0);