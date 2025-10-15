#!/usr/bin/env node
// Direct database query to check what actually exists

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Direct database query to check actual structure\n');

try {
    // Try to select from the table directly to see what columns exist
    const { data, error } = await supabase
        .from('entity_master_l01')
        .select('*')
        .limit(1);
    
    if (error) {
        console.log('❌ Direct select error:', error.message);
        
        // Try with schema prefix
        const { data: schemaData, error: schemaError } = await supabase
            .from('global.entity_master_l01')
            .select('*')
            .limit(1);
            
        if (schemaError) {
            console.log('❌ Schema select error:', schemaError.message);
        } else {
            console.log('✅ Columns from schema select:');
            if (schemaData && schemaData.length > 0) {
                Object.keys(schemaData[0]).forEach(key => {
                    console.log(`  ${key}`);
                });
            }
        }
        
    } else {
        console.log('✅ Columns from direct select:');
        if (data && data.length > 0) {
            Object.keys(data[0]).forEach(key => {
                const value = data[0][key];
                const type = typeof value;
                console.log(`  ${key}: ${type} (${value === null ? 'null' : 'has value'})`);
            });
        }
    }
    
} catch (error) {
    console.log('❌ Exception:', error.message);
}

process.exit(0);