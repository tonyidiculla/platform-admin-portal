#!/usr/bin/env node
// Check the actual column types in the database

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Checking column types in entity_master_l01\n');

try {
    // Query the information schema to get column types
    const { data, error } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type, udt_name')
        .eq('table_schema', 'global')
        .eq('table_name', 'entity_master_l01')
        .order('ordinal_position');
    
    if (error) {
        console.log('❌ Error:', error.message);
    } else {
        console.log('📊 Column types:');
        data.forEach(col => {
            const type = col.data_type === 'USER-DEFINED' ? col.udt_name : col.data_type;
            console.log(`  ${col.column_name}: ${type}`);
        });
    }
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

process.exit(0);