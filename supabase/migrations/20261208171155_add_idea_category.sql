ALTER TABLE public.ideas
  ADD COLUMN category TEXT NOT NULL DEFAULT 'Produto',
  ADD CONSTRAINT ideas_category_valid
    CHECK (category IN ('Produto', 'Marketing', 'Interno'));

GRANT UPDATE (category) ON TABLE public.ideas TO authenticated;

CREATE OR REPLACE VIEW public.idea_board
WITH (security_invoker = true)
AS
SELECT
  i.id,
  i.author_id,
  i.title,
  i.description,
  i.created_at,
  i.vote_count,
  coalesce(author.display_name, 'Membro') AS author_name,
  coalesce(voters.display_names, '{}'::text[]) AS voter_names,
  i.category
FROM public.ideas AS i
LEFT JOIN public.profiles AS author
  ON author.id = i.author_id
LEFT JOIN LATERAL (
  SELECT array_agg(p.display_name ORDER BY p.display_name) AS display_names
  FROM public.idea_votes AS v
  JOIN public.profiles AS p
    ON p.id = v.user_id
  WHERE v.idea_id = i.id
) AS voters ON true;

REVOKE ALL ON public.idea_board FROM anon;
REVOKE ALL ON public.idea_board FROM authenticated;
GRANT SELECT ON public.idea_board TO authenticated;
