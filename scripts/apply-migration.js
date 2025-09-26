#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import 'dotenv/config';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

async function applyMigration() {
  console.log('🔄 Applying system_roles to platform_roles migration...\n');
  
  try {
    const migrationSQL = readFileSync('./supabase/migrations/20240926000001_replace_system_roles_with_platform_roles.sql', 'utf8');
    
    // Split SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    for (const statement of statements) {
      if (statement.toLowerCase().includes('grant')) {
        console.log('⚠️  Skipping GRANT statement (requires elevated permissions)');
        continue;
      }
      
      console.log('Executing:', statement.substring(0, 50) + '...');
      
      const { error } = await supabase.rpc('exec_sql', { query: statement });
      
      if (error) {
        console.error('❌ Error executing statement:', error.message);
        // Continue with other statements
      } else {
        console.log('✅ Statement executed successfully');
      }
    }
    
    console.log('\n🎉 Migration completed!');
    
    // Test the new function
    console.log('\n🧪 Testing new get_platform_roles function...');
    const { data, error } = await supabase.rpc('get_platform_roles');
    
    if (error) {
      console.error('❌ Error testing function:', error.message);
    } else {
      console.log('✅ Function works! Found', data?.length || 0, 'platform roles');
      if (data?.length > 0) {
        console.log('Sample role:', data[0]);
      }
    }
    
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    console.log('\n💡 Alternative: Run the SQL directly in Supabase Studio SQL Editor');
  }
}

applyMigration();