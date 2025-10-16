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

console.log('URL:', supabaseUrl ? '✓' : '✗');
console.log('Service Key:', supabaseServiceKey ? '✓' : '✗');
console.log('');

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function checkTableExists() {
  console.log('🔍 Checking if emr_vitals_catalog exists in master_data schema...\n');
  
  // Method 1: Try to query information_schema
  try {
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_schema, table_name')
      .eq('table_schema', 'master_data')
      .eq('table_name', 'emr_vitals_catalog')
      .single();
    
    if (data) {
      console.log('✅ Table EXISTS in master_data schema');
      console.log(data);
      return true;
    }
    
    if (error) {
      console.log('⚠️  Information schema query failed:', error.message);
    }
  } catch (err) {
    console.log('⚠️  Method 1 failed:', err.message);
  }
  
  // Method 2: Check all tables in master_data schema
  console.log('\n📋 Attempting to list all tables in master_data schema...');
  try {
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'master_data')
      .order('table_name');
    
    if (data) {
      console.log(`\n✅ Found ${data.length} tables in master_data schema:`);
      data.forEach(t => console.log('  -', t.table_name));
      
      const exists = data.some(t => t.table_name === 'emr_vitals_catalog');
      if (exists) {
        console.log('\n✅ emr_vitals_catalog is in the list');
      } else {
        console.log('\n❌ emr_vitals_catalog NOT found in master_data schema');
      }
      return exists;
    }
    
    if (error) {
      console.log('❌ Error:', error.message);
    }
  } catch (err) {
    console.log('❌ Method 2 failed:', err.message);
  }
  
  // Method 3: Try RPC to execute raw SQL
  console.log('\n🔧 Trying RPC exec_sql...');
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'master_data' 
        ORDER BY table_name;
      `
    });
    
    if (data) {
      console.log('✅ RPC call succeeded');
      console.log('Tables found:', data);
      return data.some(row => row.table_name === 'emr_vitals_catalog');
    }
    
    if (error) {
      console.log('❌ RPC Error:', error.message);
    }
  } catch (err) {
    console.log('❌ Method 3 failed:', err.message);
  }
  
  console.log('\n⚠️  Could not determine if table exists using available methods');
  console.log('Please run this in Supabase SQL Editor:');
  console.log(`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'master_data' 
      AND table_name = 'emr_vitals_catalog'
    );
  `);
  
  return false;
}

checkTableExists().catch(console.error);
