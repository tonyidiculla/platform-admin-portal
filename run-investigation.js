import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function runInvestigation() {
    console.log('🔍 Running comprehensive constraint investigation...\n');

    try {
        const { data, error } = await supabase.rpc('investigate_constraints');

        if (error) {
            console.log('❌ Investigation failed:', error);
            return;
        }

        if (data && data.success) {
            console.log('📋 Constraints on entity_master_l01:');
            console.log(JSON.stringify(data.constraints, null, 2));

            console.log('\n🔗 Employee Role Assignment Dependencies:');
            console.log(JSON.stringify(data.employee_dependencies, null, 2));

            console.log('\n✅ Check Constraint Details:');
            console.log('Status check constraint:', data.check_constraint);

            console.log('\n📊 Sample Entity Data:');
            console.log(JSON.stringify(data.sample_entities, null, 2));

            // Analyze the results
            console.log('\n🧐 Analysis:');
            
            const constraints = data.constraints || [];
            const fkConstraints = constraints.filter(c => c.constraint_type === 'FOREIGN KEY');
            const checkConstraints = constraints.filter(c => c.constraint_type === 'CHECK');

            console.log(`- Found ${fkConstraints.length} foreign key constraints`);
            console.log(`- Found ${checkConstraints.length} check constraints`);
            
            if (data.employee_dependencies && data.employee_dependencies.length > 0) {
                console.log(`- Found ${data.employee_dependencies.length} employee role assignment records`);
            }

            if (data.check_constraint) {
                console.log(`- Status check constraint: ${data.check_constraint}`);
            }
        }
    } catch (err) {
        console.log('❌ Exception:', err.message);
    }
}

runInvestigation().catch(console.error);