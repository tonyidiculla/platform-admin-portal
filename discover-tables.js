/**
 * Discover what tables are actually available in the API
 */
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function discoverAvailableTables() {
  console.log('Discovering available tables in the API...');
  
  // Try to access the suggested table from the error
  console.log('\n1. Testing suggested table: hospitals_dashboard_tiles');
  try {
    const { data, error } = await supabase
      .from('hospitals_dashboard_tiles')
      .select('*')
      .limit(1);
    
    if (!error) {
      console.log('✅ hospitals_dashboard_tiles is accessible');
      if (data && data[0]) {
        console.log('Columns:', Object.keys(data[0]));
      }
    } else {
      console.log('❌ hospitals_dashboard_tiles error:', error.message);
    }
  } catch (e) {
    console.log('Error accessing hospitals_dashboard_tiles:', e.message);
  }

  // Try some common profile-related table names
  const possibleTables = [
    'user_profiles',
    'profiles', 
    'users',
    'master_profiles',
    'platform_users',
    'admin_profiles',
    'user_accounts'
  ];

  console.log('\n2. Testing common profile table names:');
  for (const tableName of possibleTables) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('count()', { count: 'exact' })
        .limit(1);
      
      if (!error) {
        console.log(`✅ ${tableName} is accessible`);
        
        // Get sample data
        const { data: sampleData, error: sampleError } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);
        
        if (!sampleError && sampleData && sampleData[0]) {
          console.log(`  Columns: ${Object.keys(sampleData[0]).join(', ')}`);
        }
      }
    } catch (e) {
      // Silently continue
    }
  }

  // Try to get the PostgREST introspection endpoint
  console.log('\n3. Checking PostgREST introspection:');
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
      headers: {
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
      }
    });
    
    if (response.ok) {
      const data = await response.text();
      console.log('PostgREST response available');
      
      // Extract table names from OpenAPI spec if available
      if (data.includes('"paths"')) {
        const pathMatches = data.match(/"\/([\w_]+)"/g);
        if (pathMatches) {
          const tables = pathMatches
            .map(match => match.replace(/["/]/g, ''))
            .filter(name => name && !name.includes('rpc'))
            .slice(0, 10); // First 10 tables
          console.log('Available API endpoints/tables:', tables);
        }
      }
    }
  } catch (e) {
    console.log('Cannot access PostgREST introspection');
  }

  console.log('\n✅ Discovery completed!');
}

discoverAvailableTables();