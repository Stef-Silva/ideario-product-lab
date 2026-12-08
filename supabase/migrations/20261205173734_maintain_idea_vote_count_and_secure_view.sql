ALTER TABLE public.ideas
  ADD COLUMN vote_count INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT ideas_vote_count_nonnegative CHECK (vote_count >= 0);

CREATE INDEX ideas_vote_rank_idx
  ON public.ideas (vote_count DESC, created_at DESC);

REVOKE UPDATE ON TABLE public.ideas FROM authenticated;
GRANT UPDATE (title, description) ON public.ideas TO authenticated;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.maintain_idea_vote_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF (SELECT auth.uid()) IS NULL
       OR (SELECT auth.uid()) IS DISTINCT FROM NEW.user_id THEN
      RAISE EXCEPTION 'Vote user must match the authenticated user'
        USING ERRCODE = '42501';
    END IF;

    UPDATE public.ideas
    SET vote_count = vote_count + 1
    WHERE id = NEW.idea_id;

    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF EXISTS (
      SELECT 1
      FROM public.ideas
      WHERE id = OLD.idea_id
    ) THEN
      IF (SELECT auth.uid()) IS NULL
         OR (SELECT auth.uid()) IS DISTINCT FROM OLD.user_id THEN
        RAISE EXCEPTION 'Vote user must match the authenticated user'
          USING ERRCODE = '42501';
      END IF;

      UPDATE public.ideas
      SET vote_count = vote_count - 1
      WHERE id = OLD.idea_id;
    END IF;

    RETURN OLD;
  END IF;

  RETURN NULL;
END;
$function$;

REVOKE ALL ON FUNCTION private.maintain_idea_vote_count()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER maintain_idea_vote_count_after_change
  AFTER INSERT OR DELETE ON public.idea_votes
  FOR EACH ROW
  EXECUTE FUNCTION private.maintain_idea_vote_count();

CREATE OR REPLACE VIEW public.idea_board
WITH (security_invoker = true)
AS
SELECT id, author_id, title, description, created_at, vote_count
FROM public.ideas;

REVOKE ALL ON public.idea_board FROM PUBLIC, anon;
GRANT SELECT ON public.idea_board TO authenticated;
