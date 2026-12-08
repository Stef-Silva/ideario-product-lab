CREATE TABLE public.ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ideas_title_valid
    CHECK (title = btrim(title) AND char_length(title) BETWEEN 1 AND 80),
  CONSTRAINT ideas_description_max_length
    CHECK (char_length(description) <= 500)
);

CREATE INDEX ideas_author_id_idx ON public.ideas (author_id);

ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ideas FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ideas TO authenticated;

CREATE POLICY ideas_select_authenticated
  ON public.ideas FOR SELECT TO authenticated
  USING (true);

CREATE POLICY ideas_insert_as_author
  ON public.ideas FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = author_id);

CREATE POLICY ideas_update_own
  ON public.ideas FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = author_id)
  WITH CHECK ((SELECT auth.uid()) = author_id);

CREATE POLICY ideas_delete_own
  ON public.ideas FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = author_id);
