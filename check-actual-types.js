#!/usr/bin/env node
// Check actual column types from the database table

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

console.log('🔍 Checking actual column types from database\n');

async function checkColumnTypes() {
    try {
        // Query the information schema to get actual column types
        const { data, error } = await supabase
            .rpc('sql', {
                query: `
                    SELECT 
                        column_name, 
                        data_type,
                        udt_name,
                        is_nullable,
                        column_default
                    FROM information_schema.columns 
                    WHERE table_schema = 'global' 
                      AND table_name = 'entity_master_l01'
                    ORDER BY ordinal_position;
                `
            });
        
        if (error) {
            console.log('❌ Error querying schema:', error.message);
            
            // Alternative: Use pg_typeof on actual data
            console.log('\n🔄 Trying alternative approach with pg_typeof...\n');
            
            const { data: sampleData, error: sampleError } = await supabase
                .rpc('sql', {
                    query: `
                        SELECT 
                            pg_typeof(entity_id) as entity_id_type,
                            pg_typeof(entity_name) as entity_name_type,
                            pg_typeof(billing_email) as billing_email_type,
                            pg_typeof(vat_gst_number) as vat_gst_number_type,
                            pg_typeof(organization_id) as organization_id_type,
                            pg_typeof(assigned_manager_id) as assigned_manager_id_type,
                            pg_typeof(created_by) as created_by_type,
                            pg_typeof(updated_by) as updated_by_type,
                            pg_typeof(is_active) as is_active_type,
                            pg_typeof(is_regulated) as is_regulated_type,
                            pg_typeof(incorporation_date) as incorporation_date_type,
                            pg_typeof(accreditation_details) as accreditation_details_type,
                            pg_typeof(logo_storage) as logo_storage_type
                        FROM global.entity_master_l01 
                        LIMIT 1;
                    `
                });
                
            if (sampleError) {
                console.log('❌ Alternative approach failed:', sampleError.message);
            } else {
                console.log('✅ Column types from pg_typeof:');
                Object.entries(sampleData[0] || {}).forEach(([key, value]) => {
                    console.log(`  ${key}: ${value}`);
                });
            }
            
        } else {
            console.log('✅ Column types from information_schema:');
            data.forEach(col => {
                const type = col.data_type === 'USER-DEFINED' ? col.udt_name : col.data_type;
                console.log(`  ${col.column_name}: ${type} (nullable: ${col.is_nullable})`);
            });
        }
        
    } catch (error) {
        console.log('❌ Exception:', error.message);
    }
}

await checkColumnTypes();
process.exit(0);