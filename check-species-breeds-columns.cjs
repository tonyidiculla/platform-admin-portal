require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function checkColumns() {
  console.log('🔍 Checking actual column names in species and breeds tables...\n');

  try {
    // Get a sample row from species table
    const { data: speciesData, error: speciesError } = await supabase
      .schema('master_data')
      .from('species')
      .select('*')
      .limit(1);

    if (speciesError) {
      console.log('❌ Error querying species:', speciesError.message);
    } else if (speciesData && speciesData.length > 0) {
      console.log('✅ Species table columns:');
      console.log(Object.keys(speciesData[0]));
      console.log('\nSample row:', speciesData[0]);
    } else {
      console.log('⚠️  Species table is empty');
    }

    console.log('\n' + '='.repeat(80) + '\n');

    // Get a sample row from breeds table
    const { data: breedsData, error: breedsError } = await supabase
      .schema('master_data')
      .from('breeds')
      .select('*')
      .limit(1);

    if (breedsError) {
      console.log('❌ Error querying breeds:', breedsError.message);
    } else if (breedsData && breedsData.length > 0) {
      console.log('✅ Breeds table columns:');
      console.log(Object.keys(breedsData[0]));
      console.log('\nSample row:', breedsData[0]);
    } else {
      console.log('⚠️  Breeds table is empty');
    }

  } catch (err) {
    console.error('❌ Error:', err);
  }
}

checkColumns();
