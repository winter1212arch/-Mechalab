
-- MechaLab Demo RU — Supabase schema
-- Run once in Supabase SQL Editor.

create table if not exists public.demo_settings (
  id boolean primary key default true,
  founder_open boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = true)
);

insert into public.demo_settings(id, founder_open)
values (true, true)
on conflict (id) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  badge text not null default 'Founder',
  joined_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Мой проект',
  code text not null default '',
  scene jsonb not null default '{"objects":[]}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.demo_settings enable row level security;

create policy "Users can read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can read own projects"
on public.projects for select
using (auth.uid() = user_id);

create policy "Users can create own projects"
on public.projects for insert
with check (auth.uid() = user_id);

create policy "Users can update own projects"
on public.projects for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own projects"
on public.projects for delete
using (auth.uid() = user_id);

create policy "Anyone can read demo founder state"
on public.demo_settings for select
using (true);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  founder_enabled boolean;
begin
  select founder_open into founder_enabled
  from public.demo_settings
  where id = true;

  insert into public.profiles(id, display_name, badge)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    case when coalesce(founder_enabled, false) then 'Founder' else 'Member' end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- When the demo closes:
-- update public.demo_settings set founder_open = false where id = true;
-- Existing Founder badges remain unchanged.


-- =========================================================
-- MechaLab Demo v1.2 — community / referral / MechaCoins
-- =========================================================

alter table public.profiles
  add column if not exists referral_code text unique,
  add column if not exists referred_by uuid references auth.users(id) on delete set null,
  add column if not exists mechacoins_available integer not null default 0,
  add column if not exists mechacoins_pending integer not null default 0,
  add column if not exists bio text not null default '',
  add column if not exists country text not null default '',
  add column if not exists preferred_language text not null default 'ru',
  add column if not exists is_creator boolean not null default false,
  add column if not exists is_developer boolean not null default false;

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references auth.users(id) on delete cascade,
  invited_id uuid not null references auth.users(id) on delete cascade unique,
  status text not null default 'registered' check (status in ('registered','qualified','released','cancelled')),
  reward_pending integer not null default 100,
  created_at timestamptz not null default now(),
  qualified_at timestamptz,
  released_at timestamptz
);

create table if not exists public.mecha_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  bucket text not null check (bucket in ('pending','available')),
  reason text not null,
  referral_id uuid references public.referrals(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.community_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  source_project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  published boolean not null default false,
  likes_count integer not null default 0,
  copies_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_likes (
  project_id uuid not null references public.community_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(project_id,user_id)
);

create table if not exists public.academy_lessons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  level text not null check (level in ('beginner','intermediate','advanced')),
  description text not null default '',
  reward_mc integer not null default 0,
  sort_order integer not null default 0,
  active boolean not null default true
);

create table if not exists public.academy_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.academy_lessons(id) on delete cascade,
  completed boolean not null default false,
  completed_at timestamptz,
  primary key(user_id,lesson_id)
);

alter table public.referrals enable row level security;
alter table public.mecha_transactions enable row level security;
alter table public.community_projects enable row level security;
alter table public.project_likes enable row level security;
alter table public.academy_lessons enable row level security;
alter table public.academy_progress enable row level security;

drop policy if exists "Users read own referrals" on public.referrals;
create policy "Users read own referrals"
on public.referrals for select
using (auth.uid() = inviter_id or auth.uid() = invited_id);

drop policy if exists "Users read own transactions" on public.mecha_transactions;
create policy "Users read own transactions"
on public.mecha_transactions for select
using (auth.uid() = user_id);

drop policy if exists "Community public read" on public.community_projects;
create policy "Community public read"
on public.community_projects for select
using (published = true or auth.uid() = owner_id);

drop policy if exists "Community owner insert" on public.community_projects;
create policy "Community owner insert"
on public.community_projects for insert
with check (auth.uid() = owner_id);

drop policy if exists "Community owner update" on public.community_projects;
create policy "Community owner update"
on public.community_projects for update
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

drop policy if exists "Likes public read" on public.project_likes;
create policy "Likes public read"
on public.project_likes for select using (true);

drop policy if exists "Likes own insert" on public.project_likes;
create policy "Likes own insert"
on public.project_likes for insert
with check (auth.uid() = user_id);

drop policy if exists "Likes own delete" on public.project_likes;
create policy "Likes own delete"
on public.project_likes for delete
using (auth.uid() = user_id);

drop policy if exists "Academy public read" on public.academy_lessons;
create policy "Academy public read"
on public.academy_lessons for select
using (active = true);

drop policy if exists "Academy progress own read" on public.academy_progress;
create policy "Academy progress own read"
on public.academy_progress for select
using (auth.uid() = user_id);

drop policy if exists "Academy progress own insert" on public.academy_progress;
create policy "Academy progress own insert"
on public.academy_progress for insert
with check (auth.uid() = user_id);

drop policy if exists "Academy progress own update" on public.academy_progress;
create policy "Academy progress own update"
on public.academy_progress for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Referral code generator
create or replace function public.make_referral_code(user_id uuid)
returns text
language sql
immutable
as $$
  select upper(substr(replace(user_id::text,'-',''),1,12));
$$;

-- Replace signup trigger so it also captures referral code from metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  founder_enabled boolean;
  inviter uuid;
  incoming_code text;
begin
  select founder_open into founder_enabled
  from public.demo_settings
  where id = true;

  incoming_code := nullif(new.raw_user_meta_data ->> 'referral_code','');

  if incoming_code is not null then
    select p.id into inviter
    from public.profiles p
    where p.referral_code = upper(incoming_code)
    limit 1;
  end if;

  insert into public.profiles(
    id, display_name, badge, referral_code, referred_by
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    case when coalesce(founder_enabled, false) then 'Founder' else 'Member' end,
    public.make_referral_code(new.id),
    case when inviter = new.id then null else inviter end
  );

  if inviter is not null and inviter <> new.id then
    insert into public.referrals(inviter_id, invited_id, status, reward_pending)
    values(inviter, new.id, 'registered', 100)
    on conflict(invited_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- First project qualifies the referral and immediately increases pending MC.
create or replace function public.qualify_referral_after_first_project()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  r public.referrals;
  project_count integer;
begin
  select count(*) into project_count
  from public.projects
  where user_id = new.user_id;

  if project_count = 1 then
    select * into r
    from public.referrals
    where invited_id = new.user_id and status = 'registered'
    for update;

    if found then
      update public.referrals
      set status='qualified', qualified_at=now()
      where id=r.id;

      update public.profiles
      set mechacoins_pending = mechacoins_pending + r.reward_pending
      where id=r.inviter_id;

      insert into public.mecha_transactions(user_id, amount, bucket, reason, referral_id)
      values(r.inviter_id, r.reward_pending, 'pending', 'Qualified referral', r.id);
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists on_first_project_qualifies_referral on public.projects;
create trigger on_first_project_qualifies_referral
after insert on public.projects
for each row execute procedure public.qualify_referral_after_first_project();

-- Manual release function for official launch day.
-- Run this after 2026-12-12 when you are ready to unlock accumulated MC.
create or replace function public.release_pending_mechacoins()
returns integer
language plpgsql
security definer set search_path = ''
as $$
declare
  affected integer;
begin
  update public.profiles
  set mechacoins_available = mechacoins_available + mechacoins_pending,
      mechacoins_pending = 0
  where mechacoins_pending > 0;

  get diagnostics affected = row_count;

  update public.referrals
  set status='released', released_at=now()
  where status='qualified';

  return affected;
end;
$$;

-- Never expose the launch-day unlock RPC to browser roles.
revoke all on function public.release_pending_mechacoins() from public;
revoke all on function public.release_pending_mechacoins() from anon;
revoke all on function public.release_pending_mechacoins() from authenticated;

-- Leaderboard views
create or replace view public.referral_leaderboard as
select
  p.display_name,
  p.badge,
  p.mechacoins_pending,
  count(r.id) filter (where r.status in ('qualified','released'))::int as qualified_referrals
from public.profiles p
left join public.referrals r on r.inviter_id = p.id
group by p.display_name, p.badge, p.mechacoins_pending
order by qualified_referrals desc, p.mechacoins_pending desc;

create or replace view public.mecha_leaderboard as
select
  display_name,
  badge,
  mechacoins_available,
  mechacoins_pending,
  (mechacoins_available + mechacoins_pending) as total_mc
from public.profiles
order by total_mc desc;

insert into public.academy_lessons(slug,title,level,description,reward_mc,sort_order)
values
('arduino-basics','Arduino: первые шаги','beginner','Контроллер, питание и цифровые пины.',100,10),
('ultrasonic','HC-SR04: расстояние','beginner','Подключение ультразвукового датчика.',100,20),
('motors-l298n','Два мотора и L298N','intermediate','Управление двумя DC-моторами.',150,30),
('obstacle-robot','Робот объезжает препятствия','intermediate','Собери и протестируй автономного робота.',250,40)
on conflict(slug) do update set
title=excluded.title,
level=excluded.level,
description=excluded.description,
reward_mc=excluded.reward_mc,
sort_order=excluded.sort_order;


-- RC5 Community
create table if not exists public.project_comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.community_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table public.project_comments enable row level security;
drop policy if exists "Comments public read" on public.project_comments;
create policy "Comments public read" on public.project_comments for select using (true);
drop policy if exists "Comments own insert" on public.project_comments;
create policy "Comments own insert" on public.project_comments for insert with check (auth.uid() = user_id);
drop policy if exists "Comments own delete" on public.project_comments;
create policy "Comments own delete" on public.project_comments for delete using (auth.uid() = user_id);
create index if not exists project_comments_project_idx on public.project_comments(project_id, created_at);

create unique index if not exists community_projects_source_unique on public.community_projects(source_project_id) where source_project_id is not null;

create or replace function public.toggle_project_like(target_project uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); liked boolean;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if exists(select 1 from public.project_likes where project_id=target_project and user_id=uid) then
    delete from public.project_likes where project_id=target_project and user_id=uid;
    update public.community_projects set likes_count=greatest(0,likes_count-1) where id=target_project; liked:=false;
  else
    insert into public.project_likes(project_id,user_id) values(target_project,uid) on conflict do nothing;
    update public.community_projects set likes_count=likes_count+1 where id=target_project; liked:=true;
  end if;
  return liked;
end; $$;
revoke all on function public.toggle_project_like(uuid) from public;
grant execute on function public.toggle_project_like(uuid) to authenticated;

create or replace function public.publish_project(source_id uuid, public_title text, public_description text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); out_id uuid;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if not exists(select 1 from public.projects where id=source_id and user_id=uid) then raise exception 'Project not found or not owned by user'; end if;
  insert into public.community_projects(owner_id,source_project_id,title,description,published,updated_at)
  values(uid,source_id,left(coalesce(nullif(trim(public_title),''),'Без названия'),120),left(coalesce(public_description,''),1000),true,now())
  on conflict (source_project_id) do update set title=excluded.title,description=excluded.description,published=true,updated_at=now()
  returning id into out_id;
  return out_id;
end; $$;
revoke all on function public.publish_project(uuid,text,text) from public;
grant execute on function public.publish_project(uuid,text,text) to authenticated;


-- =========================================================
-- RC7 Public Release: feedback + developer admin
-- =========================================================

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  kind text not null default 'idea' check (kind in ('bug','idea','question','other')),
  body text not null check (char_length(body) between 3 and 3000),
  status text not null default 'new' check (status in ('new','reviewing','done','closed')),
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

drop policy if exists "Users create feedback" on public.feedback;
create policy "Users create feedback"
on public.feedback for insert
with check (auth.uid() = user_id);

drop policy if exists "Users read own feedback" on public.feedback;
create policy "Users read own feedback"
on public.feedback for select
using (auth.uid() = user_id);

create or replace function public.is_current_user_developer()
returns boolean
language sql
stable
security definer set search_path=''
as $$
  select coalesce((
    select is_developer
    from public.profiles
    where id = auth.uid()
  ), false);
$$;

revoke all on function public.is_current_user_developer() from public;
grant execute on function public.is_current_user_developer() to authenticated;

drop policy if exists "Developers read feedback" on public.feedback;
create policy "Developers read feedback"
on public.feedback for select
using (public.is_current_user_developer());

drop policy if exists "Developers update feedback" on public.feedback;
create policy "Developers update feedback"
on public.feedback for update
using (public.is_current_user_developer())
with check (public.is_current_user_developer());

-- Aggregated admin dashboard. Does not expose private email addresses.
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer set search_path=''
as $$
declare
  result jsonb;
begin
  if not public.is_current_user_developer() then
    raise exception 'Developer access required';
  end if;

  select jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'founders', (select count(*) from public.profiles where badge ilike '%Founder%'),
    'projects', (select count(*) from public.projects),
    'community_projects', (select count(*) from public.community_projects where published=true),
    'qualified_referrals', (select count(*) from public.referrals where status in ('qualified','released')),
    'pending_mc', (select coalesce(sum(mechacoins_pending),0) from public.profiles),
    'feedback_new', (select count(*) from public.feedback where status='new')
  ) into result;

  return result;
end;
$$;

revoke all on function public.admin_dashboard_stats() from public;
grant execute on function public.admin_dashboard_stats() to authenticated;

create or replace function public.admin_grant_mechacoins(
  target_user uuid,
  grant_amount integer,
  grant_reason text default 'Manual developer grant'
)
returns boolean
language plpgsql
security definer set search_path=''
as $$
begin
  if not public.is_current_user_developer() then
    raise exception 'Developer access required';
  end if;

  if grant_amount = 0 or abs(grant_amount) > 100000 then
    raise exception 'Invalid grant amount';
  end if;

  update public.profiles
  set mechacoins_available = greatest(0, mechacoins_available + grant_amount)
  where id = target_user;

  if not found then raise exception 'User not found'; end if;

  insert into public.mecha_transactions(user_id, amount, bucket, reason)
  values(target_user, grant_amount, 'available', left(coalesce(grant_reason,'Manual grant'),250));

  return true;
end;
$$;

revoke all on function public.admin_grant_mechacoins(uuid,integer,text) from public;
grant execute on function public.admin_grant_mechacoins(uuid,integer,text) to authenticated;

create or replace function public.admin_set_founder_open(open_value boolean)
returns boolean
language plpgsql
security definer set search_path=''
as $$
begin
  if not public.is_current_user_developer() then
    raise exception 'Developer access required';
  end if;

  update public.demo_settings
  set founder_open=open_value, updated_at=now()
  where id=true;

  return true;
end;
$$;

revoke all on function public.admin_set_founder_open(boolean) from public;
grant execute on function public.admin_set_founder_open(boolean) to authenticated;


-- Backfill referral codes for existing profiles.
update public.profiles
set referral_code = upper(substr(replace(id::text,'-',''),1,8))
where referral_code is null or referral_code = '';

create index if not exists referrals_inviter_idx on public.referrals(inviter_id, created_at desc);
create index if not exists referrals_invited_idx on public.referrals(invited_id);
create index if not exists mecha_transactions_user_idx on public.mecha_transactions(user_id, created_at desc);
