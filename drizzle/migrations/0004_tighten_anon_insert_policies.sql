DROP POLICY IF EXISTS "anyone can record a completion" ON public.completions;
CREATE POLICY "anyone can record a completion" ON public.completions FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(student_name) BETWEEN 1 AND 40
  AND device_id ~ '^[0-9a-fA-F-]{36}$'
  AND char_length(theme_id) BETWEEN 1 AND 100
  AND char_length(theme_title) <= 200
  AND day BETWEEN 1 AND 10
  AND (mood_before IS NULL OR mood_before BETWEEN 0 AND 3)
  AND (mood_after IS NULL OR mood_after BETWEEN 0 AND 3)
  AND (score_max IS NULL OR (score_max BETWEEN 0 AND 500 AND score BETWEEN 0 AND score_max))
  AND jsonb_typeof(mistakes) = 'array' AND jsonb_array_length(mistakes) <= 50
);

DROP POLICY IF EXISTS "Anyone uploads recordings" ON storage.objects;
CREATE POLICY "Anyone uploads recordings" ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (
  bucket_id = 'recordings'
  AND name ~ '^rec/[0-9a-fA-F-]{36}/[0-9a-fA-F-]{36}\.(webm|ogg|m4a)$'
);