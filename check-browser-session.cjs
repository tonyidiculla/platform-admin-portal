const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkSession() {
    console.log('\n🔐 Checking Browser Auth Session\n');
    console.log('Using anon key (same as browser):');
    console.log('Key prefix:', supabaseAnonKey.substring(0, 20) + '...');
    
    // Simulate what happens when browser makes request
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
        console.error('❌ Error getting session:', error.message);
        return;
    }
    
    if (!session) {
        console.log('❌ No active session found');
        console.log('→ User needs to log in');
        return;
    }
    
    console.log('\n✅ Active session found:');
    console.log('   User ID:', session.user.id);
    console.log('   Email:', session.user.email);
    console.log('   Token issued:', new Date(session.user.created_at).toLocaleString());
    
    // Now try to fetch pets using this session (as browser does)
    console.log('\n📋 Testing pet fetch with browser session...');
    const { data: pets, error: petsError } = await supabase
        .from('pets')
        .select('*');
    
    if (petsError) {
        console.error('❌ Error fetching pets:', petsError.message);
        console.error('   Code:', petsError.code);
        console.error('   Details:', petsError.details);
    } else {
        console.log(`✅ Pets returned: ${pets?.length || 0}`);
        if (pets && pets.length > 0) {
            pets.forEach(pet => {
                console.log(`   ✓ ${pet.name} (${pet.pet_platform_id})`);
            });
        }
    }
}

checkSession().catch(console.error);
