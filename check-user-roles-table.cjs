const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkUserRolesTable() {
    console.log('\n🔍 Checking user_roles Table Structure\n');
    console.log('============================================================\n');

    // Try different schemas
    const schemas = ['public', 'master_data', 'global'];
    
    for (const schema of schemas) {
        console.log(`\n📋 Checking schema: ${schema}`);
        
        const { data, error } = await supabase
            .schema(schema)
            .from('user_roles')
            .select('*')
            .limit(1);
        
        if (!error && data) {
            console.log(`✅ user_roles table found in ${schema} schema!`);
            if (data[0]) {
                console.log('\nColumns:', Object.keys(data[0]).join(', '));
                console.log('\nSample data:');
                console.log(JSON.stringify(data[0], null, 2));
            } else {
                console.log('(Table is empty)');
            }
            
            // Check all rows
            const { data: allRows } = await supabase
                .schema(schema)
                .from('user_roles')
                .select('*');
            
            if (allRows && allRows.length > 0) {
                console.log(`\nTotal rows: ${allRows.length}`);
            }
        } else if (error) {
            console.log(`❌ ${error.message}`);
        }
    }

    // Check Tony's user ID
    console.log('\n\n📋 Getting Tony\'s user ID...');
    const { data: profile } = await supabase
        .from('profiles')
        .select('user_id, email, full_name')
        .eq('email', 'tony@fusionduotech.com')
        .single();
    
    if (profile) {
        console.log('\n✅ Tony\'s user_id:', profile.user_id);
        console.log('   Email:', profile.email);
        console.log('   Name:', profile.full_name);
    }

    // Check profiles table for super admin fields
    console.log('\n\n📋 Checking profiles table for super admin fields...');
    const { data: fullProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', 'tony@fusionduotech.com')
        .single();
    
    if (fullProfile) {
        console.log('\n✅ Profile fields related to admin/privileges:');
        Object.keys(fullProfile).forEach(key => {
            if (key.includes('admin') || key.includes('super') || key.includes('privilege') || key.includes('role')) {
                console.log(`   ${key}: ${fullProfile[key]}`);
            }
        });
        
        console.log('\n�� Complete profile:');
        console.log(JSON.stringify(fullProfile, null, 2));
    }
}

checkUserRolesTable().catch(console.error);
