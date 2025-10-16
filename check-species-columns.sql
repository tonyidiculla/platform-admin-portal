-- Check actual column names in species and breeds tables
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'master_data'
AND table_name IN ('species', 'breeds')
ORDER BY table_name, ordinal_position;
