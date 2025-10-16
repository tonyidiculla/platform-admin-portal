-- Check the actual policy definitions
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
AND tablename = 'user_to_role_assignment'
ORDER BY cmd, policyname;
