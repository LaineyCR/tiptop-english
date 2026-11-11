CREATE TABLE public.student_codes (
  name_key text PRIMARY KEY,
  display_name text NOT NULL,
  device_id text NOT NULL,
  pin_hash text,
  failed_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.student_codes TO service_role;
ALTER TABLE public.student_codes ENABLE ROW LEVEL SECURITY;