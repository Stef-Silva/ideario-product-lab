CREATE OR REPLACE VIEW public.idea_board
WITH (security_invoker = false)
AS
SELECT
  i.id,
  i.author_id,
  i.title,
  i.description,
  i.created_at,
  COUNT(v.user_id)::INTEGER AS vote_count
FROM public.ideas AS i
LEFT JOIN public.idea_votes AS v ON v.idea_id = i.id
GROUP BY i.id, i.author_id, i.title, i.description, i.created_at;

REVOKE ALL ON public.idea_board FROM PUBLIC, anon;
GRANT SELECT ON public.idea_board TO authenticated;
