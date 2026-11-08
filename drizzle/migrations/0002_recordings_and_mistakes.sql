ALTER TABLE public.completions ADD COLUMN IF NOT EXISTS mistakes jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE public.recordings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name text NOT NULL CHECK (char_length(student_name) BETWEEN 1 AND 40),
  device_id text NOT NULL,
  theme_id text NOT NULL,
  theme_title text NOT NULL,
  day int NOT NULL,
  day_title text,
  prompt_fr text NOT NULL,
  model text NOT NULL,
  path text NOT NULL,
  coach_comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.recordings TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.recordings TO authenticated;
GRANT ALL ON public.recordings TO service_role;
ALTER TABLE public.recordings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can add a recording" ON public.recordings FOR INSERT TO anon, authenticated WITH CHECK (coach_comment IS NULL AND path LIKE 'rec/%');
CREATE POLICY "Coach reads recordings" ON public.recordings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'coach'));
CREATE POLICY "Coach updates recordings" ON public.recordings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'coach')) WITH CHECK (public.has_role(auth.uid(), 'coach'));
CREATE POLICY "Coach deletes recordings" ON public.recordings FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'coach'));

CREATE POLICY "Anyone uploads recordings" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'recordings' AND name LIKE 'rec/%');
CREATE POLICY "Coach reads recording files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'recordings' AND public.has_role(auth.uid(), 'coach'));
CREATE POLICY "Coach deletes recording files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'recordings' AND public.has_role(auth.uid(), 'coach'));