#!/usr/bin/env node
// Use a direct SQL query to check column types

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Checking column types using SQL query\n');

try {
    // Use a direct SQL query
    const { data, error } = await supabase.rpc('sql', {
        query: `
            SELECT 
                column_name, 
                data_type,
                udt_name,
                is_nullable
            FROM information_schema.columns 
            WHERE table_schema = 'global' 
              AND table_name = 'entity_master_l01'
            ORDER BY ordinal_position;
        `
    });
    
    if (error) {
        console.log('❌ Error:', error.message);
        
        // Try alternative approach - describe the table
        console.log('\n🔄 Trying alternative approach...');
        
        const { data: tableData, error: tableError } = await supabase
            .from('global.entity_master_l01')
            .select('*')
            .limit(1);
            
        if (tableError) {
            console.log('❌ Table error:', tableError.message);
        } else {
            console.log('✅ Sample record (showing structure):');
            if (tableData.length > 0) {
                Object.keys(tableData[0]).forEach(key => {
                    const value = tableData[0][key];
                    const type = typeof value;
                    console.log(`  ${key}: ${type} (${value === null ? 'null' : 'has value'})`);
                });
            }
        }
        
    } else {
        console.log('✅ Column types:', data);
    }
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);