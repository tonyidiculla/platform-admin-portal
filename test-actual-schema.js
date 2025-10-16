const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL || 'https://kzokffftffgdmrughkfv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2tmZmZ0ZmZnZG1ydWdoa2Z2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzU1MDEzMiwiZXhwIjoyMDY5MTI2MTMyfQ.gcWRm9rJjT_HQOHlbonLC6BTERYqDST6BFX7lxBHd1o';
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function testActualSchema() {
  console.log('🧪 Testing actual database schema and data...\n');

  try {
    // Test the current working query from the app
    console.log('🔍 Fetching users with current working method...');
    const supabaseClient = supabase;
    
    const schemaResult = await supabaseClient
      .schema('master_data')
      .from('profiles')
      .select(`
        *, 
        icon_storage,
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
      .limit(1);

    if (schemaResult.error) {
      console.log('❌ Schema access failed:', schemaResult.error.message);
      
      // Try fallback method
      console.log('\n🔄 Trying fallback RPC method...');
      const rpcResult = await supabaseClient.rpc('exec_sql', {
        query: 'SELECT * FROM master_data.profiles LIMIT 1'
      });
      
      if (rpcResult.error) {
        console.log('❌ RPC also failed:', rpcResult.error.message);
      } else {
        console.log('✅ RPC worked, data:', rpcResult.data);
      }
    } else if (schemaResult.data && schemaResult.data.length > 0) {
      console.log('✅ Successfully retrieved user data!');
      const user = schemaResult.data[0];
      
      console.log('\n📋 ACTUAL fields in master_data.profiles:');
      const profileFields = { ...user };
      delete profileFields.role_assignments;
      console.log(Object.keys(profileFields).sort());
      
      console.log('\n📄 Sample profile record structure:');
      Object.keys(profileFields).forEach(key => {
        const value = profileFields[key];
        const type = typeof value;
        console.log(`  ${key}: ${type} = ${JSON.stringify(value)}`);
      });
      
      if (user.role_assignments && user.role_assignments.length > 0) {
        console.log('\n📋 ACTUAL role assignment structure:');
        const roleAssignment = user.role_assignments[0];
        console.log('Role assignment fields:', Object.keys(roleAssignment));
        
        console.log('\n📄 Sample role assignment:');
        Object.keys(roleAssignment).forEach(key => {
          const value = roleAssignment[key];
          const type = typeof value;
          console.log(`  ${key}: ${type} = ${JSON.stringify(value)}`);
        });
        
        if (roleAssignment.platform_role) {
          console.log('\n📋 ACTUAL platform role structure:');
          console.log('Platform role fields:', Object.keys(roleAssignment.platform_role));
          
          console.log('\n📄 Sample platform role:');
          Object.keys(roleAssignment.platform_role).forEach(key => {
            const value = roleAssignment.platform_role[key];
            const type = typeof value;
            console.log(`  ${key}: ${type} = ${JSON.stringify(value)}`);
          });
        }
      }
    } else {
      console.log('⚠️  No data found in profiles table');
    }
  } catch (err) {
    console.log('❌ Exception:', err.message);
    console.log('Stack:', err.stack);
  }
}

testActualSchema().catch(console.error);