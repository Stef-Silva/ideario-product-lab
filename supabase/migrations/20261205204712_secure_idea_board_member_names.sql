drop policy if exists idea_votes_select_own on public.idea_votes;

create policy idea_votes_select_authenticated
on public.idea_votes for select to authenticated
using (true);

create or replace view public.idea_board
with (security_invoker = true)
as
select
  i.id,
  i.author_id,
  i.title,
  i.description,
  i.created_at,
  i.vote_count,
  coalesce(author.display_name, 'Membro') as author_name,
  coalesce(voters.display_names, '{}'::text[]) as voter_names
from public.ideas i
left join public.profiles author on author.id = i.author_id
left join lateral (
  select array_agg(p.display_name order by p.display_name) as display_names
  from public.idea_votes v
  join public.profiles p on p.id = v.user_id
  where v.idea_id = i.id
) voters on true;

revoke all on public.idea_board from anon;
revoke all on public.idea_board from authenticated;
grant select on public.idea_board to authenticated;
