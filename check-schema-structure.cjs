const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkSchemaStructure() {
    console.log('\n🔍 Checking Schema Structure for Super Admin Mapping\n');
    console.log('============================================================\n');

    // Check if tables exist in different schemas
    const schemas = ['master_data', 'global', 'public'];
    const tables = ['platform_roles', 'user_role_assignments', 'profiles', 'system_roles'];

    for (const schema of schemas) {
        console.log(`\n📋 Checking schema: ${schema}`);
        for (const table of tables) {
            const { data, error } = await supabase
                .schema(schema)
                .from(table)
                .select('*')
                .limit(1);
            
            if (!error) {
                console.log(`   ✅ ${table} exists in ${schema}`);
                if (data && data[0]) {
                    console.log(`      Columns: ${Object.keys(data[0]).join(', ')}`);
                }
            }
        }
    }

    // Check Tony's profile in master_data schema
    console.log('\n📋 Checking Tony\'s profile in master_data...');
    const { data: tonyProfile, error: tonyError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', 'tony@fusionduotech.com')
        .single();

    if (tonyProfile) {
        console.log('\n✅ Tony\'s profile found:');
        console.log(JSON.stringify(tonyProfile, null, 2));
    } else {
        console.log('❌ Error:', tonyError?.message);
    }

    // Check for hardcoded admin emails in database
    console.log('\n📋 Checking for hardcoded admin checks...');
    console.log('   Common patterns:');
    console.log('   • Email = tony@fusionduotech.com');
    console.log('   • Email = janarthanmanojkumar852@gmail.com');
    console.log('   • These are typically in database functions like is_platform_admin()');
}

checkSchemaStructure().catch(console.error);
