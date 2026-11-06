-- CHARTBOOK profile photo support. Run once in Supabase SQL Editor.
ALTER TABLE public.chartbook_profiles ADD COLUMN IF NOT EXISTS avatar_url text;