import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '.env.local') });
dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('🔧 Environment Check:');
console.log('URL:', supabaseUrl ? '✓' : '✗');
console.log('Service Key:', supabaseServiceKey ? '✓' : '✗');
console.log('');

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables');
  process.exit(1);
}

// Create Supabase client with service role key (bypasses RLS)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  db: { schema: 'master_data' },
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Create regular Supabase client (with RLS)
const supabaseAnon = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '', {
  db: { schema: 'master_data' },
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function fetchPetsData() {
  console.log('📊 Fetching pets data from master_data.pets...\n');

  // Test 1: Fetch with Service Role (bypasses RLS)
  console.log('🔑 Test 1: Fetching with SERVICE ROLE (bypasses RLS)');
  console.log('─'.repeat(60));
  try {
    const { data, error, count } = await supabaseAdmin
      .from('pets')
      .select('*', { count: 'exact' })
      .limit(5);

    if (error) {
      console.error('❌ Service Role Error:', error.message);
      console.error('Details:', error);
    } else {
      console.log(`✅ Success! Found ${count} total pets`);
      console.log(`📋 Showing first ${data.length} records:\n`);
      console.table(data);
    }
  } catch (err) {
    console.error('❌ Exception:', err.message);
  }

  console.log('\n');

  // Test 2: Fetch with Anon Key (RLS enforced)
  console.log('🔒 Test 2: Fetching with ANON KEY (RLS enforced)');
  console.log('─'.repeat(60));
  try {
    const { data, error, count } = await supabaseAnon
      .from('pets')
      .select('*', { count: 'exact' })
      .limit(5);

    if (error) {
      console.error('❌ Anon Key Error:', error.message);
      console.error('Details:', error);
      console.log('\n⚠️  RLS POLICIES ARE BLOCKING ACCESS!');
      console.log('This is expected if no user is authenticated.');
    } else {
      console.log(`✅ Success! Found ${count} total pets`);
      console.log(`📋 Showing first ${data.length} records:\n`);
      console.table(data);
    }
  } catch (err) {
    console.error('❌ Exception:', err.message);
  }

  console.log('\n');

  // Test 3: Check if RLS is enabled
  console.log('🔍 Test 3: Checking RLS Status');
  console.log('─'.repeat(60));
  try {
    const { data, error } = await supabaseAdmin.rpc('exec_sql', {
      sql: `
        SELECT 
          schemaname,
          tablename,
          rowsecurity as rls_enabled
        FROM pg_tables
        WHERE schemaname = 'master_data' 
        AND tablename = 'pets';
      `
    });

    if (error) {
      console.log('⚠️  Cannot check RLS status (exec_sql function may not exist)');
      console.log('Run this query in Supabase SQL Editor:');
      console.log(`
        SELECT 
          schemaname,
          tablename,
          rowsecurity as rls_enabled
        FROM pg_tables
        WHERE schemaname = 'master_data' 
        AND tablename = 'pets';
      `);
    } else {
      console.log('RLS Status:', data);
      if (data && data[0]) {
        if (data[0].rls_enabled) {
          console.log('✅ RLS is ENABLED on master_data.pets');
        } else {
          console.log('⚠️  RLS is DISABLED on master_data.pets');
        }
      }
    }
  } catch (err) {
    console.log('⚠️  Could not check RLS status:', err.message);
  }

  console.log('\n');

  // Test 4: Check existing RLS policies
  console.log('📜 Test 4: Checking Existing RLS Policies');
  console.log('─'.repeat(60));
  console.log('Run this query in Supabase SQL Editor to see existing policies:');
  console.log(`
    SELECT 
      schemaname,
      tablename,
      policyname,
      permissive,
      roles,
      cmd,
      qual,
      with_check
    FROM pg_policies
    WHERE schemaname = 'master_data' 
    AND tablename = 'pets';
  `);

  console.log('\n');
  console.log('=' .repeat(60));
  console.log('📋 SUMMARY');
  console.log('=' .repeat(60));
  console.log('');
  console.log('If you see RLS errors above, you need to create RLS policies.');
  console.log('See recommendations below for proper RLS setup.');
  console.log('');
}

async function showRecommendedRLS() {
  console.log('=' .repeat(60));
  console.log('🔒 RECOMMENDED RLS POLICIES FOR master_data.pets');
  console.log('=' .repeat(60));
  console.log('');
  console.log('Copy and run these SQL statements in Supabase SQL Editor:');
  console.log('');
  console.log(`-- 1. Enable RLS on pets table
ALTER TABLE master_data.pets ENABLE ROW LEVEL SECURITY;

-- 2. Allow service role full access (for admin operations)
CREATE POLICY "Service role has full access to pets"
  ON master_data.pets
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. Allow authenticated users to view pets in their organization
CREATE POLICY "Users can view pets in their organization"
  ON master_data.pets
  FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );

-- 4. Allow authenticated users to insert pets in their organization
CREATE POLICY "Users can insert pets in their organization"
  ON master_data.pets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );

-- 5. Allow authenticated users to update pets in their organization
CREATE POLICY "Users can update pets in their organization"
  ON master_data.pets
  FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );

-- 6. Allow authenticated users to delete pets in their organization (optional)
CREATE POLICY "Users can delete pets in their organization"
  ON master_data.pets
  FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM master_data.profiles 
      WHERE id = auth.uid()
    )
  );

-- 7. Allow platform admins to view all pets (if you have admin roles)
CREATE POLICY "Platform admins can view all pets"
  ON master_data.pets
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM master_data.user_to_role_assignment ura
      JOIN master_data.platform_roles pr ON pr.id = ura.role_id
      WHERE ura.user_id = auth.uid()
      AND pr.role_name = 'platform_admin'
    )
  );
`);
  console.log('');
  console.log('=' .repeat(60));
  console.log('📝 RLS POLICY EXPLANATION');
  console.log('=' .repeat(60));
  console.log('');
  console.log('1. Service Role Policy: Allows backend/admin operations to bypass RLS');
  console.log('2. View Policy: Users can only see pets in their organization');
  console.log('3. Insert Policy: Users can only create pets in their organization');
  console.log('4. Update Policy: Users can only modify pets in their organization');
  console.log('5. Delete Policy: Users can only delete pets in their organization');
  console.log('6. Admin Policy: Platform admins can view all pets across organizations');
  console.log('');
  console.log('💡 TIP: Adjust these policies based on your specific requirements!');
  console.log('');
}

// Run tests
fetchPetsData()
  .then(() => showRecommendedRLS())
  .catch(console.error);
