CREATE TABLE public.idea_votes (
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT idea_votes_pkey PRIMARY KEY (idea_id, user_id)
);

CREATE INDEX idea_votes_user_id_idx ON public.idea_votes (user_id);

ALTER TABLE public.idea_votes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.idea_votes FROM PUBLIC, anon;
GRANT SELECT, INSERT, DELETE ON TABLE public.idea_votes TO authenticated;

CREATE POLICY idea_votes_select_own
  ON public.idea_votes FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY idea_votes_insert_own
  ON public.idea_votes FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY idea_votes_delete_own
  ON public.idea_votes FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);
