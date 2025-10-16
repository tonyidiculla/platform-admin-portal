require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
);

async function checkBucket() {
  const { data, error } = await supabase.storage.listBuckets();
  
  if (error) {
    console.error('Error:', error.message);
    return;
  }
  
  console.log('📦 Available storage buckets:');
  data.forEach(bucket => {
    console.log('  -', bucket.name, '(public:', bucket.public, ')');
  });
  
  const avatarsBucket = data.find(b => b.name === 'avatars');
  if (!avatarsBucket) {
    console.log('\n⚠️  avatars bucket does NOT exist - creating it now...');
    
    // Create the bucket
    const { data: createData, error: createError } = await supabase.storage.createBucket('avatars', {
      public: true,
      fileSizeLimit: 5242880, // 5MB
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp']
    });
    
    if (createError) {
      console.error('❌ Failed to create bucket:', createError.message);
    } else {
      console.log('✅ avatars bucket created successfully!');
    }
  } else {
    console.log('\n✅ avatars bucket exists');
  }
}

checkBucket();
