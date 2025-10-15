#!/usr/bin/env node
// Get all columns from entity_master_l01 by examining the actual data structure

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('📋 Listing all columns from entity_master_l01 table\n');

try {
    // Use the working READ function to get the column structure
    const { data, error } = await supabase.rpc('crud_entity_master_l01', {
        operation: 'READ',
        limit_count: 1
    });
    
    if (error) {
        console.log('❌ Error:', error.message);
    } else if (data?.success && data?.data?.length > 0) {
        const entity = data.data[0];
        console.log('✅ All columns in entity_master_l01 table:');
        console.log('=' .repeat(60));
        
        // Sort columns alphabetically for easier reading
        const sortedColumns = Object.keys(entity).sort();
        
        sortedColumns.forEach((columnName, index) => {
            const value = entity[columnName];
            let type = typeof value;
            let additional = '';
            
            if (value === null) {
                type = 'NULL';
                additional = '(nullable)';
            } else if (type === 'string') {
                // Check if it looks like a UUID
                if (value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)) {
                    type = 'UUID';
                    additional = '(as string)';
                } else if (value.match(/^\d{4}-\d{2}-\d{2}/)) {
                    type = 'TIMESTAMP/DATE';
                    additional = '(as string)';
                } else {
                    type = 'TEXT';
                }
            } else if (type === 'object' && value !== null) {
                type = 'JSONB';
            } else if (type === 'boolean') {
                type = 'BOOLEAN';
            } else if (type === 'number') {
                type = 'NUMBER';
            }
            
            console.log(`${(index + 1).toString().padStart(2, ' ')}. ${columnName.padEnd(35, ' ')} ${type.padEnd(15, ' ')} ${additional}`);
        });
        
        console.log('\n' + '=' .repeat(60));
        console.log(`Total columns: ${sortedColumns.length}`);
        
        // Group by type
        console.log('\n🔍 Columns grouped by type:');
        const columnsByType = {};
        sortedColumns.forEach(columnName => {
            const value = entity[columnName];
            let type = 'TEXT';
            
            if (value === null) {
                type = 'NULL';
            } else if (typeof value === 'string') {
                if (value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)) {
                    type = 'UUID';
                } else if (value.match(/^\d{4}-\d{2}-\d{2}/)) {
                    type = 'TIMESTAMP';
                }
            } else if (typeof value === 'object' && value !== null) {
                type = 'JSONB';
            } else if (typeof value === 'boolean') {
                type = 'BOOLEAN';
            } else if (typeof value === 'number') {
                type = 'NUMBER';
            }
            
            if (!columnsByType[type]) columnsByType[type] = [];
            columnsByType[type].push(columnName);
        });
        
        Object.keys(columnsByType).sort().forEach(type => {
            console.log(`\n${type}:`);
            columnsByType[type].forEach(col => console.log(`  - ${col}`));
        });
        
    } else {
        console.log('❌ No data found');
    }
    
} catch (error) {
    console.log('❌ Exception:', error.message);
}

process.exit(0);