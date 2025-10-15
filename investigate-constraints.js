import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function checkConstraints() {
    console.log('🔍 Investigating constraint issues on entity_master_l01...\n');

    // 1. Check what's in employee_role_assignments that references entity_platform_id
    console.log('📊 Checking employee_role_assignments table...');
    try {
        const { data: employeeData, error: employeeError } = await supabase
            .from('global.employee_role_assignments')
            .select('entity_platform_id, id')
            .limit(10);

        if (employeeError) {
            console.log('❌ Error accessing employee_role_assignments:', employeeError.message);
        } else {
            console.log('✅ Sample employee_role_assignments records:');
            console.table(employeeData);
        }
    } catch (err) {
        console.log('❌ Exception:', err.message);
    }

    // 2. Check current entity_platform_id values in entity_master_l01
    console.log('\n📊 Checking current entity_platform_id values...');
    try {
        const { data: entityData, error: entityError } = await supabase
            .from('global.entity_master_l01')
            .select('entity_platform_id, entity_name, entity_id')
            .limit(10);

        if (entityError) {
            console.log('❌ Error accessing entity_master_l01:', entityError.message);
        } else {
            console.log('✅ Current entity_platform_id values:');
            console.table(entityData);
        }
    } catch (err) {
        console.log('❌ Exception:', err.message);
    }

    // 3. Check if there are any records in employee_role_assignments for our test entity
    const testEntityId = '639e9d01-756f-4776-80ed-075e5cedefb6';
    console.log(`\n🔍 Checking dependencies for test entity ${testEntityId}...`);
    
    try {
        // First get the entity_platform_id for our test entity
        const { data: testEntity } = await supabase
            .from('global.entity_master_l01')
            .select('entity_platform_id, entity_name')
            .eq('entity_id', testEntityId)
            .single();

        if (testEntity) {
            console.log(`✅ Test entity: ${testEntity.entity_name}, platform_id: ${testEntity.entity_platform_id}`);

            // Check if this platform_id is referenced in employee_role_assignments
            const { data: deps, error: depsError } = await supabase
                .from('global.employee_role_assignments')
                .select('*')
                .eq('entity_platform_id', testEntity.entity_platform_id);

            if (depsError) {
                console.log('❌ Error checking dependencies:', depsError.message);
            } else {
                console.log(`📋 Found ${deps.length} employee role assignments for this entity_platform_id`);
                if (deps.length > 0) {
                    console.table(deps);
                }
            }
        }
    } catch (err) {
        console.log('❌ Exception:', err.message);
    }

    // 4. Test the status constraint by trying valid values
    console.log('\n🔍 Testing is_active constraint...');
    try {
        const { data: testResult } = await supabase.rpc('crud_entity_master_l01', {
            operation: 'TEST_COLUMN',
            p_entity_id: testEntityId,
            test_column: 'is_active',
            test_value: 'false'  // Try false instead of true
        });

        console.log('✅ is_active false test:', testResult?.message || 'No result');
    } catch (err) {
        console.log('❌ is_active test failed:', err.message);
    }
}

checkConstraints().catch(console.error);