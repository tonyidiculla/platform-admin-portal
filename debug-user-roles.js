import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function debugUserRoles() {
    console.log('🔍 Debugging user roles mapping...\n');

    // Step 1: Check profiles table
    console.log('📋 Checking master_data.profiles...');
    const { data: profiles, error: profilesError } = await supabase
        .schema('master_data')
        .from('profiles')
        .select('user_platform_id, first_name, last_name, email')
        .limit(5);

    if (profilesError) {
        console.log('❌ Profiles error:', profilesError.message);
        return;
    }

    console.log('✅ Found profiles:', profiles?.length || 0);
    if (profiles && profiles.length > 0) {
        console.table(profiles);
    }

    // Step 2: Check user_to_role_assignment table
    console.log('\n📋 Checking master_data.user_to_role_assignment...');
    const { data: assignments, error: assignmentsError } = await supabase
        .schema('master_data')
        .from('user_to_role_assignment')
        .select('*')
        .limit(10);

    if (assignmentsError) {
        console.log('❌ Assignments error:', assignmentsError.message);
    } else {
        console.log('✅ Found assignments:', assignments?.length || 0);
        if (assignments && assignments.length > 0) {
            console.table(assignments);
        }
    }

    // Step 3: Check platform_roles table
    console.log('\n📋 Checking master_data.platform_roles...');
    const { data: roles, error: rolesError } = await supabase
        .schema('master_data')
        .from('platform_roles')
        .select('*')
        .limit(10);

    if (rolesError) {
        console.log('❌ Roles error:', rolesError.message);
    } else {
        console.log('✅ Found roles:', roles?.length || 0);
        if (roles && roles.length > 0) {
            console.table(roles);
        }
    }

    // Step 4: Test the join query (same as in the app)
    console.log('\n🔗 Testing join query...');
    const { data: joinResult, error: joinError } = await supabase
        .schema('master_data')
        .from('profiles')
        .select(`
            user_platform_id,
            first_name,
            last_name,
            email,
            role_assignments:user_to_role_assignment!user_platform_id(
                id,
                is_active,
                platform_role_id,
                platform_role:platform_roles(
                    id,
                    role_name,
                    display_name,
                    privilege_level
                )
            )
        `)
        .limit(5);

    if (joinError) {
        console.log('❌ Join query error:', joinError.message);
        console.log('Error details:', joinError);
    } else {
        console.log('✅ Join query successful:', joinResult?.length || 0, 'results');
        if (joinResult && joinResult.length > 0) {
            console.log('\n🔍 Detailed results:');
            joinResult.forEach((user, index) => {
                console.log(`\n--- User ${index + 1}: ${user.first_name} ${user.last_name} ---`);
                console.log('Email:', user.email);
                console.log('Platform ID:', user.user_platform_id);
                console.log('Role assignments:', user.role_assignments?.length || 0);
                if (user.role_assignments && user.role_assignments.length > 0) {
                    user.role_assignments.forEach((assignment, idx) => {
                        console.log(`  Assignment ${idx + 1}:`, {
                            id: assignment.id,
                            is_active: assignment.is_active,
                            platform_role_id: assignment.platform_role_id,
                            role: assignment.platform_role
                        });
                    });
                }
            });
        }
    }

    // Step 5: Check if there's a mismatch in user_platform_id values
    console.log('\n🔍 Checking for user_platform_id mismatches...');
    if (profiles && assignments && profiles.length > 0 && assignments.length > 0) {
        const profileIds = profiles.map(p => p.user_platform_id);
        const assignmentIds = assignments.map(a => a.user_platform_id);
        
        console.log('Profile IDs:', profileIds);
        console.log('Assignment IDs:', assignmentIds);
        
        const missingInAssignments = profileIds.filter(id => !assignmentIds.includes(id));
        const missingInProfiles = assignmentIds.filter(id => !profileIds.includes(id));
        
        if (missingInAssignments.length > 0) {
            console.log('⚠️ Profile IDs with no role assignments:', missingInAssignments);
        }
        if (missingInProfiles.length > 0) {
            console.log('⚠️ Assignment IDs with no matching profiles:', missingInProfiles);
        }
        if (missingInAssignments.length === 0 && missingInProfiles.length === 0) {
            console.log('✅ All profile IDs have matching assignments');
        }
    }
}

debugUserRoles().catch(console.error);