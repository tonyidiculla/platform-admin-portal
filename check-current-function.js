#!/usr/bin/env node
// Use the currently working function to see actual column structure

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Using current working function to see column structure\n');

try {
    // The current function should be crud_entity_master_l01 (from latest migration)
    const { data, error } = await supabase.rpc('crud_entity_master_l01', {
        operation: 'READ',
        limit_count: 1
    });
    
    if (error) {
        console.log('❌ Error with crud_entity_master_l01:', error.message);
        console.log('Full error:', JSON.stringify(error, null, 2));
    } else if (data?.success && data?.data?.length > 0) {
        const entity = data.data[0];
        console.log('✅ Actual columns in the database (from working function):');
        Object.keys(entity).sort().forEach(key => {
            const value = entity[key];
            const type = typeof value;
            let typeDescription = type;
            
            if (value === null) {
                typeDescription = 'null';
            } else if (type === 'string') {
                if (value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)) {
                    typeDescription = 'UUID (as string)';
                } else if (value.match(/^\d{4}-\d{2}-\d{2}/)) {
                    typeDescription = 'Date/Timestamp (as string)';
                } else {
                    typeDescription = 'text';
                }
            } else if (type === 'object' && value !== null) {
                typeDescription = 'JSON/JSONB';
            }
            
            console.log(`  ${key}: ${typeDescription}`);
        });
        
        console.log('\n🔍 Columns that appear to be UUIDs:');
        Object.entries(entity).forEach(([key, value]) => {
            if (typeof value === 'string' && value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)) {
                console.log(`  ${key}: ${value}`);
            }
        });
        
    } else {
        console.log('❌ No data returned');
        console.log('Response:', JSON.stringify(data, null, 2));
    }
    
} catch (error) {
    console.log('❌ Exception:', error.message);
}

process.exit(0);