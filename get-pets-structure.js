import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env.local') });
dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  db: { schema: 'master_data' },
  auth: { autoRefreshToken: false, persistSession: false }
});

async function getPetsTableStructure() {
  console.log('📋 Getting complete pets table structure...\n');
  
  // Get the single pet record with all its data
  const { data: pets, error } = await supabase
    .from('pets')
    .select('*')
    .limit(1);
  
  if (error) {
    console.error('Error:', error);
    return;
  }
  
  if (pets && pets.length > 0) {
    const pet = pets[0];
    console.log('🐕 Pet Record: Giorno\n');
    console.log('═'.repeat(80));
    
    // Display each field nicely
    Object.entries(pet).forEach(([key, value]) => {
      const displayValue = value === null ? '(null)' : 
                          typeof value === 'boolean' ? (value ? 'Yes' : 'No') :
                          value;
      console.log(`${key.padEnd(20)} : ${displayValue}`);
    });
    
    console.log('═'.repeat(80));
    console.log('\n📊 Column Names (CSV):\n');
    console.log(Object.keys(pet).join(', '));
    
    console.log('\n\n🔍 Checking for organization_id column...\n');
    if ('organization_id' in pet) {
      console.log('✅ organization_id EXISTS:', pet.organization_id || '(null)');
    } else {
      console.log('❌ organization_id column NOT FOUND');
      console.log('\n⚠️  WARNING: RLS policies expect organization_id column!');
      console.log('You need to either:');
      console.log('1. Add organization_id column to pets table, OR');
      console.log('2. Modify RLS policies to use a different column for organization isolation');
    }
    
    console.log('\n\n💡 Analysis:\n');
    console.log('- user_platform_id:', pet.user_platform_id || '(not set)');
    console.log('- user_id:', pet.user_id || '(not set)');
    console.log('- Species:', pet.species);
    console.log('- Breed:', pet.breed);
    console.log('- Pet is stored with platform IDs, may need to link to organizations table');
  }
}

getPetsTableStructure().catch(console.error);
