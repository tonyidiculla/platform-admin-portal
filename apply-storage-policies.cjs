require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
);

async function applyStoragePolicies() {
  console.log('📦 Applying storage policies for avatars bucket...\n');

  // Read the SQL file
  const sqlPath = path.join(__dirname, 'supabase', 'migrations', 'avatars_storage_policies.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  // Remove comments and split by semicolon
  const statements = sql
    .split('\n')
    .filter(line => !line.trim().startsWith('--') && line.trim() !== '')
    .join('\n')
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length > 0);

  console.log(`Found ${statements.length} SQL statements to execute\n`);

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];
    console.log(`\n[${i + 1}/${statements.length}] Executing statement...`);
    console.log(statement.substring(0, 100) + (statement.length > 100 ? '...' : ''));

    try {
      const { data, error } = await supabase.rpc('exec_sql', { sql_query: statement + ';' });
      
      if (error) {
        // Try direct query if RPC doesn't work
        const { error: directError } = await supabase.from('_').select('*').limit(0);
        
        // Since we can't execute DDL directly via JS client, we need to use the SQL editor
        console.log('⚠️  Cannot execute DDL via client. Please run this SQL in Supabase SQL Editor.');
        break;
      }
      
      console.log('✅ Success');
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('MANUAL STEP REQUIRED:');
  console.log('='.repeat(60));
  console.log('\nPlease run the following SQL in your Supabase SQL Editor:');
  console.log('\n1. Go to: https://supabase.com/dashboard/project/YOUR_PROJECT/sql/new');
  console.log('2. Copy and paste the contents of:');
  console.log('   supabase/migrations/avatars_storage_policies.sql');
  console.log('3. Click "Run" to execute the policies');
  console.log('\nFile location:');
  console.log('  ', sqlPath);
  console.log('\n' + '='.repeat(60));
}

applyStoragePolicies();
