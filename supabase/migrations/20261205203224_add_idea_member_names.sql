create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Authenticated users can read profiles"
on public.profiles for select to authenticated
using (true);

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(initcap(replace(split_part(coalesce(new.email, ''), '@', 1), '.', ' ')), ''),
      'Membro'
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user_profile() from public, anon, authenticated;

create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.handle_new_user_profile();

insert into public.profiles (id, display_name)
select
  id,
  coalesce(
    nullif(btrim(raw_user_meta_data ->> 'display_name'), ''),
    nullif(initcap(replace(split_part(coalesce(email, ''), '@', 1), '.', ' ')), ''),
    'Membro'
  )
from auth.users
on conflict (id) do nothing;

create or replace view public.idea_board as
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
grant select on public.idea_board to authenticated;
