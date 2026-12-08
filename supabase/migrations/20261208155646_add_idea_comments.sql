CREATE TABLE public.idea_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT idea_comments_content_valid
    CHECK (
      content = btrim(content)
      AND char_length(content) BETWEEN 1 AND 300
    )
);

CREATE INDEX idea_comments_idea_created_at_idx
  ON public.idea_comments (idea_id, created_at);

CREATE INDEX idea_comments_author_id_idx
  ON public.idea_comments (author_id);

ALTER TABLE public.idea_comments ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.idea_comments
  FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.idea_comments TO authenticated;
GRANT UPDATE (content) ON TABLE public.idea_comments TO authenticated;

CREATE POLICY idea_comments_select_authenticated
  ON public.idea_comments FOR SELECT TO authenticated
  USING (true);

CREATE POLICY idea_comments_insert_as_author
  ON public.idea_comments FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND (SELECT auth.uid()) = author_id
  );

CREATE POLICY idea_comments_update_own
  ON public.idea_comments FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = author_id)
  WITH CHECK ((SELECT auth.uid()) = author_id);

CREATE POLICY idea_comments_delete_own
  ON public.idea_comments FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = author_id);
