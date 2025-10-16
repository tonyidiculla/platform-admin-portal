require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

// Create client with ANON key (like browser does)
const anonClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

(async () => {
  console.log('🔍 Testing with ANON KEY (like browser)...\n');
  
  // Try to query without auth
  console.log('Test 1: Query WITHOUT authentication');
  const { data: unauthed, error: unauthError } = await anonClient
    .schema('master_data')
    .from('pets')
    .select('id, name')
    .limit(1);
  
  if (unauthError) {
    console.log('❌ Cannot query (expected):', unauthError.message);
  } else {
    console.log('⚠️  Could query without auth:', unauthed);
  }
  
  // Sign in as user
  console.log('\nTest 2: Sign in as user');
  const { data: authData, error: signInError } = await anonClient.auth.signInWithPassword({
    email: 'tony@fusionduotech.com',
    password: 'your_password_here' // You'll need to provide this
  });
  
  if (signInError) {
    console.error('❌ Cannot sign in:', signInError.message);
    console.log('\n⚠️  Cannot test authenticated queries without credentials');
    console.log('The browser is already authenticated, so this should work there.');
    return;
  }
  
  console.log('✅ Signed in as:', authData.user.email);
  console.log('User ID:', authData.user.id);
  
  // Try query with auth
  console.log('\nTest 3: Query WITH authentication');
  const { data: authed, error: authQueryError } = await anonClient
    .schema('master_data')
    .from('pets')
    .select('*')
    .limit(1);
  
  if (authQueryError) {
    console.error('❌ Cannot query even WITH auth:', authQueryError.message);
    console.error('This means RLS policy is broken!');
  } else {
    console.log('✅ Can query with auth:', authed);
  }
  
  // Try update
  if (authed && authed[0]) {
    console.log('\nTest 4: Try UPDATE with authentication');
    const { data: updated, error: updateError } = await anonClient
      .schema('master_data')
      .from('pets')
      .update({ weight: authed[0].weight })
      .eq('id', authed[0].id)
      .select()
      .single();
    
    if (updateError) {
      console.error('❌ Cannot UPDATE:', updateError.message);
      console.error('Code:', updateError.code);
      console.error('Details:', updateError.details);
      console.error('Hint:', updateError.hint);
    } else {
      console.log('✅ UPDATE successful:', updated);
    }
  }
})();
