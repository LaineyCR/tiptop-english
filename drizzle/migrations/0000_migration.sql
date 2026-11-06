create type public.app_role as enum ('coach');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.coach_exists()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where role = 'coach')
$$;
grant execute on function public.coach_exists() to anon, authenticated;

-- The very first account becomes the coach; later accounts get no rights.
create or replace function public.assign_first_coach()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'coach') then
    insert into public.user_roles (user_id, role) values (new.id, 'coach');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_coach after insert on auth.users
for each row execute function public.assign_first_coach();

create table public.themes (
  id uuid primary key default gen_random_uuid(),
  grade text not null default '5ème',
  term int not null default 1 check (term between 1 and 3),
  title text not null,
  title_fr text not null default '',
  pitch_fr text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  days jsonb not null default '[]'::jsonb,
  source_names text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.themes to anon;
grant select, insert, update, delete on public.themes to authenticated;
grant all on public.themes to service_role;
alter table public.themes enable row level security;
create policy "public reads published" on public.themes for select to anon, authenticated using (status = 'published');
create policy "coach reads all" on public.themes for select to authenticated using (public.has_role(auth.uid(), 'coach'));
create policy "coach inserts" on public.themes for insert to authenticated with check (public.has_role(auth.uid(), 'coach'));
create policy "coach updates" on public.themes for update to authenticated using (public.has_role(auth.uid(), 'coach')) with check (public.has_role(auth.uid(), 'coach'));
create policy "coach deletes" on public.themes for delete to authenticated using (public.has_role(auth.uid(), 'coach'));

create table public.completions (
  id uuid primary key default gen_random_uuid(),
  student_name text not null check (char_length(student_name) between 1 and 40),
  device_id text not null check (char_length(device_id) between 8 and 64),
  theme_id text not null check (char_length(theme_id) <= 64),
  theme_title text not null default '' check (char_length(theme_title) <= 200),
  day int not null check (day between 1 and 10),
  mood_before int check (mood_before between 0 and 3),
  mood_after int check (mood_after between 0 and 3),
  created_at timestamptz not null default now()
);
grant insert on public.completions to anon, authenticated;
grant select on public.completions to authenticated;
grant all on public.completions to service_role;
alter table public.completions enable row level security;
create policy "anyone can record a completion" on public.completions for insert to anon, authenticated with check (true);
create policy "coach reads completions" on public.completions for select to authenticated using (public.has_role(auth.uid(), 'coach'));