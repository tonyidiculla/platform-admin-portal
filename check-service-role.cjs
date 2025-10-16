require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

console.log('🔍 Checking Service Role Key Configuration...\n');

// Check environment variables
console.log('Environment Variables:');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Not Set');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Not Set');
console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Set' : '❌ Not Set');
console.log('NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY:', process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY ? '✅ Set' : '❌ Not Set');

const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

if (!serviceRoleKey) {
  console.error('\n❌ ERROR: No service role key found!');
  console.log('\nThe service role key should be set in .env.local as:');
  console.log('SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here');
  process.exit(1);
}

console.log('\n📝 Service Role Key Info:');
console.log('Key starts with:', serviceRoleKey.substring(0, 20) + '...');
console.log('Key length:', serviceRoleKey.length);

// Decode JWT to check role
try {
  const parts = serviceRoleKey.split('.');
  if (parts.length === 3) {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
    console.log('\n🔐 JWT Payload:');
    console.log('Role:', payload.role);
    console.log('Issued at:', new Date(payload.iat * 1000).toISOString());
    
    if (payload.role !== 'service_role') {
      console.error('\n❌ ERROR: This is NOT a service_role key!');
      console.error('Current role:', payload.role);
      console.error('\nYou are using the wrong key. This appears to be:', payload.role);
      process.exit(1);
    } else {
      console.log('\n✅ Correct: This IS a service_role key');
    }
  }
} catch (err) {
  console.error('\n⚠️  Could not decode JWT:', err.message);
}

// Test with Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  serviceRoleKey
);

(async () => {
  console.log('\n🧪 Testing Service Role Access...\n');
  
  // Test 1: Simple query
  const { data, error } = await supabase
    .schema('master_data')
    .from('pets')
    .select('id, name')
    .limit(1);
  
  if (error) {
    console.error('❌ Service role CANNOT query pets:', error.message);
    console.error('Error code:', error.code);
    console.error('Error hint:', error.hint);
  } else {
    console.log('✅ Service role CAN query pets');
    console.log('Sample pet:', data);
  }
  
  // Test 2: Check RLS status
  const { data: rlsData, error: rlsError } = await supabase
    .rpc('exec_sql', { 
      sql_query: "SELECT relrowsecurity FROM pg_class WHERE relname = 'pets' AND relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'master_data');" 
    })
    .catch(() => ({ data: null, error: null }));
  
  if (rlsData) {
    console.log('\n📊 RLS Status:', rlsData);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('DIAGNOSIS:');
  console.log('='.repeat(60));
  console.log('\nService role keys SHOULD bypass RLS. If blocked, it means:');
  console.log('1. ❌ Wrong key being used (anon key instead of service_role key)');
  console.log('2. ❌ Key not properly configured in client initialization');
  console.log('3. ❌ Supabase client in hooks is using anon key, not service key');
  console.log('\nIn browser/client code, you MUST use anon key (not service key).');
  console.log('Service key should ONLY be used in server-side code!');
})();
