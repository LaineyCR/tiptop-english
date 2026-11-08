GRANT DELETE ON public.completions TO authenticated;
CREATE POLICY "Coach deletes completions" ON public.completions FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'coach'));