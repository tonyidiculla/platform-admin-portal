import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function checkConstraints() {
    console.log('🔍 Checking constraints on entity_master_l01 table...\n');

    const { data, error } = await supabase
        .from('information_schema.table_constraints')
        .select(`
            constraint_name,
            constraint_type,
            table_name,
            table_schema
        `)
        .eq('table_name', 'entity_master_l01')
        .eq('table_schema', 'global');

    if (error) {
        console.log('❌ Error querying constraints:', error);
        return;
    }

    console.log('📋 Table Constraints:');
    console.table(data);

    // Also check foreign key details
    const { data: fkData, error: fkError } = await supabase.rpc('sql', {
        query: `
            SELECT 
                tc.constraint_name,
                kcu.column_name,
                ccu.table_name AS foreign_table_name,
                ccu.column_name AS foreign_column_name
            FROM 
                information_schema.table_constraints AS tc 
                LEFT JOIN information_schema.key_column_usage AS kcu
                  ON tc.constraint_name = kcu.constraint_name
                LEFT JOIN information_schema.constraint_column_usage AS ccu
                  ON ccu.constraint_name = tc.constraint_name
            WHERE 
                tc.table_name = 'entity_master_l01' 
                AND tc.table_schema = 'global'
                AND tc.constraint_type = 'FOREIGN KEY'
        `
    });

    if (!fkError && fkData) {
        console.log('\n🔗 Foreign Key Details:');
        console.table(fkData);
    }

    // Check specific constraints
    console.log('\n🔍 Checking specific problem constraints...');
    
    // Check the employee_role_assignments table
    const { data: employeeData, error: employeeError } = await supabase
        .from('employee_role_assignments')
        .select('entity_platform_id')
        .limit(5);

    if (!employeeError) {
        console.log('\n📊 Sample entity_platform_id values in employee_role_assignments:');
        console.table(employeeData);
    }

    // Check the status constraint
    const { data: statusData, error: statusError } = await supabase.rpc('sql', {
        query: `
            SELECT 
                cc.constraint_name,
                cc.check_clause
            FROM information_schema.check_constraints cc
            JOIN information_schema.table_constraints tc 
                ON cc.constraint_name = tc.constraint_name
            WHERE tc.table_name = 'entity_master_l01' 
                AND tc.table_schema = 'global'
        `
    });

    if (!statusError && statusData) {
        console.log('\n✅ Check Constraints:');
        console.table(statusData);
    }
}

checkConstraints().catch(console.error);