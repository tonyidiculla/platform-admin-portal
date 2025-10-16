# Supabase PostgREST Configuration Fix

## Issue
The `master_data` schema is not exposed through the PostgREST API, causing table access errors.

## Solution
To expose the `master_data` schema in Supabase, you need to update the PostgREST configuration:

### 1. In Supabase Dashboard
1. Go to Settings → API
2. In the API Settings, check the "Exposed schemas" configuration
3. Add `master_data` to the list of exposed schemas

### 2. Or via SQL (if you have access)
```sql
-- Update PostgREST configuration to expose master_data schema
-- This needs to be run with appropriate permissions

-- Check current exposed schemas
SELECT current_setting('pgrst.db_schemas', true);

-- Update to include master_data schema
-- (This command may vary depending on your setup)
ALTER SYSTEM SET pgrst.db_schemas = 'public,master_data';
SELECT pg_reload_conf();
```

### 3. Alternative: Use RPC Functions
If schema exposure is not possible, create RPC functions that access master_data:

```sql
-- Create RPC function to get user profile
CREATE OR REPLACE FUNCTION public.get_current_user_profile()
RETURNS TABLE(
  id bigint,
  user_id text,
  user_platform_id text,
  first_name text,
  last_name text,
  email text,
  phone text,
  -- ... other profile fields
  created_at timestamp with time zone,
  updated_at timestamp with time zone
) 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT p.*
  FROM master_data.profiles p
  WHERE p.user_id = auth.uid()::text;
END;
$$;

-- Create RPC function to update user profile
CREATE OR REPLACE FUNCTION public.update_current_user_profile(
  profile_updates jsonb
)
RETURNS TABLE(
  id bigint,
  user_id text,
  -- ... profile fields
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE master_data.profiles
  SET 
    first_name = COALESCE((profile_updates->>'first_name')::text, first_name),
    last_name = COALESCE((profile_updates->>'last_name')::text, last_name),
    phone = COALESCE((profile_updates->>'phone')::text, phone),
    -- ... other updateable fields
    updated_at = NOW()
  WHERE user_id = auth.uid()::text;
  
  RETURN QUERY
  SELECT p.*
  FROM master_data.profiles p
  WHERE p.user_id = auth.uid()::text;
END;
$$;
```

## Current Status
The ProfileService has been updated to work with `master_data.profiles` once the schema is properly exposed.
Mock data has been removed as requested.