-- ============================================================================
-- MeowlSite — complete Supabase schema
-- ============================================================================
--
-- ONE FILE, SAFE TO RE-RUN. Every statement is idempotent: `create table if not
-- exists`, `add column if not exists`, `drop policy if exists` before create,
-- and functions are dropped before being recreated. Running it twice changes
-- nothing the second time.
--
-- WHY THIS FILE EXISTS
--
-- The previous base schema had drifted from the application in both directions:
--
--   * It was MISSING columns the client writes (projects.bg_url, logo_url,
--     pinned, sort_order, work_scope, report_seed and the four offset columns;
--     reviews.game_title and the four offset columns) and the whole
--     site_settings table.
--   * Its redemption RPC had the wrong signature. The client calls
--     submit_review_with_code(input_code, input_review_text, input_ratings),
--     but the old function was (input_code, input_discord_username,
--     input_review_text). PostgREST matches RPCs by argument name, so the
--     review flow could not have worked against that definition.
--   * invite_codes had no discord_username and no game_title, both of which
--     GenerateCodeModal inserts.
--
-- It also carries projects.description_mode: whether the portfolio description
-- is generated from the selected work areas or written by hand.
--
-- So this file is written to be additive: on a fresh project it builds
-- everything, and on an existing project it fills the gaps without touching
-- rows. Nothing here deletes data.
--
-- Run in the Supabase dashboard -> SQL Editor. Then read the verification
-- output at the bottom.
-- ============================================================================


-- ---------------------------------------------------------------------------
-- 0. Extension
-- ---------------------------------------------------------------------------

create extension if not exists pgcrypto;


-- ---------------------------------------------------------------------------
-- 1. Tables
--    Declared with their full current shape so a fresh database is complete.
--    Section 2 then back-fills any column an older database is missing.
-- ---------------------------------------------------------------------------

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  discord_username text,
  role text,
  game_title text,
  review_text text not null,
  avatar_url text,
  ratings jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  bg_offset_x integer default 0,
  bg_offset_y integer default 0,
  logo_offset_x integer default 0,
  logo_offset_y integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  steam_url text,
  details text not null default '',
  description_mode text not null default 'auto',
  bg_url text,
  logo_url text,
  work_scope text[] not null default '{}'::text[],
  report_seed text not null default '',
  pinned_reviews uuid[] not null default '{}'::uuid[],
  pinned boolean not null default false,
  sort_order integer not null default 0,
  bg_offset_x integer default 0,
  bg_offset_y integer default 0,
  logo_offset_x integer default 0,
  logo_offset_y integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invite_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  nickname text not null,
  role text,
  game_title text,
  discord_username text,
  email text,
  avatar_url text,
  used boolean not null default false,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- Editable public portfolio figures (admin panel -> Impact statistics).
create table if not exists public.site_settings (
  id text primary key check (id = 'portfolio_metrics'),
  completed_projects integer not null default 0 check (completed_projects >= 0),
  translated_words bigint not null default 0 check (translated_words >= 0)
);

insert into public.site_settings (id)
values ('portfolio_metrics')
on conflict (id) do nothing;


-- ---------------------------------------------------------------------------
-- 2. Back-fill columns on databases created before they existed
-- ---------------------------------------------------------------------------

alter table public.reviews      add column if not exists game_title text;
alter table public.reviews      add column if not exists bg_offset_x integer default 0;
alter table public.reviews      add column if not exists bg_offset_y integer default 0;
alter table public.reviews      add column if not exists logo_offset_x integer default 0;
alter table public.reviews      add column if not exists logo_offset_y integer default 0;

alter table public.projects     add column if not exists bg_url text;
alter table public.projects     add column if not exists logo_url text;
alter table public.projects     add column if not exists work_scope text[] not null default '{}'::text[];
alter table public.projects     add column if not exists report_seed text not null default '';
alter table public.projects     add column if not exists pinned boolean not null default false;
alter table public.projects     add column if not exists sort_order integer not null default 0;
alter table public.projects     add column if not exists bg_offset_x integer default 0;
alter table public.projects     add column if not exists bg_offset_y integer default 0;
alter table public.projects     add column if not exists logo_offset_x integer default 0;
alter table public.projects     add column if not exists logo_offset_y integer default 0;

alter table public.invite_codes add column if not exists game_title text;
alter table public.invite_codes add column if not exists discord_username text;
alter table public.invite_codes add column if not exists email text;
alter table public.invite_codes add column if not exists used_at timestamptz;

-- `role` was NOT NULL. The Add person form treats it as optional, and a client
-- reachable only by email may not have a job title worth recording. Empty
-- string is normalised to NULL by the client, so the column has to allow it.
alter table public.invite_codes alter column role drop not null;

-- How a project's description is produced.
--   'auto'   -> generated from work_scope on every save
--   'manual' -> written by the admin and stored verbatim in `details`
-- The back-fill only runs on the pass that creates the column, so a project
-- deliberately switched to 'auto' is never flipped back to 'manual' by a re-run.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'projects'
      and column_name = 'description_mode'
  ) then
    alter table public.projects add column description_mode text not null default 'auto';

    -- Existing rows with no work areas and their own text were never
    -- generated; keeping them as 'manual' preserves what is on the site today.
    update public.projects
       set description_mode = 'manual'
     where coalesce(array_length(work_scope, 1), 0) = 0
       and coalesce(btrim(details), '') <> '';
  end if;
end $$;


-- ---------------------------------------------------------------------------
-- 3. Constraints and indexes
-- ---------------------------------------------------------------------------

-- Email format backstop for rows written by hand in the dashboard. The client
-- validates first; this only stops obvious garbage.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'invite_codes_email_format'
      and conrelid = 'public.invite_codes'::regclass
  ) then
    alter table public.invite_codes
      add constraint invite_codes_email_format
      check (email is null or email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');
  end if;
end $$;

-- One PENDING invite per address. Partial index, so a client can be invited
-- again after their first code is used.
create unique index if not exists invite_codes_pending_email_key
  on public.invite_codes (lower(email))
  where email is not null and used = false;

create index if not exists invite_codes_unused_code_idx
  on public.invite_codes (code)
  where used = false;

create index if not exists reviews_published_created_idx
  on public.reviews (published, created_at desc);

create index if not exists projects_sort_idx
  on public.projects (sort_order, created_at desc);

-- Only the two known description sources.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'projects_description_mode_check'
      and conrelid = 'public.projects'::regclass
  ) then
    alter table public.projects
      add constraint projects_description_mode_check
      check (description_mode in ('auto', 'manual'));
  end if;
end $$;


-- ---------------------------------------------------------------------------
-- 4. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.admin_users  enable row level security;
alter table public.reviews      enable row level security;
alter table public.projects     enable row level security;
alter table public.invite_codes enable row level security;
alter table public.site_settings enable row level security;

-- Public reads: published reviews only, all projects, the metrics row.
drop policy if exists "public read published reviews" on public.reviews;
create policy "public read published reviews"
  on public.reviews for select to anon, authenticated
  using (published = true);

drop policy if exists "public read projects" on public.projects;
create policy "public read projects"
  on public.projects for select to anon, authenticated
  using (true);

drop policy if exists "Public can read portfolio metrics" on public.site_settings;
create policy "Public can read portfolio metrics"
  on public.site_settings for select to anon, authenticated
  using (true);

-- Signed-in admin allow-list check. A missing admin_users row means "not an
-- admin", so this policy is the only gate on every write below.
drop policy if exists "admin read self" on public.admin_users;
create policy "admin read self"
  on public.admin_users for select to authenticated
  using (auth.uid() = user_id);

-- Admin CRUD: reviews.
drop policy if exists "admin insert reviews" on public.reviews;
create policy "admin insert reviews"
  on public.reviews for insert to authenticated
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admin update reviews" on public.reviews;
create policy "admin update reviews"
  on public.reviews for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admin delete reviews" on public.reviews;
create policy "admin delete reviews"
  on public.reviews for delete to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Admin CRUD: projects.
drop policy if exists "admin insert projects" on public.projects;
create policy "admin insert projects"
  on public.projects for insert to authenticated
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admin update projects" on public.projects;
create policy "admin update projects"
  on public.projects for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admin delete projects" on public.projects;
create policy "admin delete projects"
  on public.projects for delete to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Admin CRUD: invite codes. `select` here is what exposes the email column,
-- so it must stay admin-only -- never add an anon policy to this table.
drop policy if exists "admin read invite codes" on public.invite_codes;
create policy "admin read invite codes"
  on public.invite_codes for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admin insert invite codes" on public.invite_codes;
create policy "admin insert invite codes"
  on public.invite_codes for insert to authenticated
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admin update invite codes" on public.invite_codes;
create policy "admin update invite codes"
  on public.invite_codes for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admin delete invite codes" on public.invite_codes;
create policy "admin delete invite codes"
  on public.invite_codes for delete to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Admin update: metrics.
drop policy if exists "Admins can update portfolio metrics" on public.site_settings;
create policy "Admins can update portfolio metrics"
  on public.site_settings for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));


-- ---------------------------------------------------------------------------
-- 5. Table privileges
--    Supabase grants these by default on new tables, but being explicit means
--    the file also works on a plain Postgres instance. RLS still decides which
--    ROWS are visible; these grants only decide which operations are legal.
-- ---------------------------------------------------------------------------

grant select on public.projects, public.reviews, public.site_settings to anon, authenticated;
grant select on public.admin_users to authenticated;
grant insert, update, delete on public.reviews, public.projects to authenticated;
grant select, insert, update, delete on public.invite_codes to authenticated;
grant update on public.site_settings to authenticated;


-- ---------------------------------------------------------------------------
-- 6. Storage bucket for reviewer avatars
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('review-avatars', 'review-avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "public view review avatars" on storage.objects;
create policy "public view review avatars"
  on storage.objects for select to public
  using (bucket_id = 'review-avatars');

drop policy if exists "admin upload review avatars" on storage.objects;
create policy "admin upload review avatars"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'review-avatars'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "admin update review avatars" on storage.objects;
create policy "admin update review avatars"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'review-avatars'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  )
  with check (
    bucket_id = 'review-avatars'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "admin delete review avatars" on storage.objects;
create policy "admin delete review avatars"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'review-avatars'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );


-- ---------------------------------------------------------------------------
-- 7. updated_at triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();


-- ---------------------------------------------------------------------------
-- 8. Realtime
--    The client subscribes to all four tables. A table missing from the
--    publication fails silently -- the UI just never updates -- so site_settings
--    is included here too.
-- ---------------------------------------------------------------------------

do $$
declare
  target text;
begin
  foreach target in array array['reviews', 'projects', 'invite_codes', 'site_settings']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', target);
    exception
      when duplicate_object then null;   -- already published
      when undefined_object then null;   -- publication missing (plain Postgres)
    end;
  end loop;
end $$;


-- ---------------------------------------------------------------------------
-- 9. RPCs
--
-- Both are dropped by name first. `create or replace` cannot change a return
-- type, and the old submit_review_with_code had a different argument list --
-- which is what produced the "Could not choose the best candidate function"
-- error this project already hit once. Dropping every overload by walking
-- pg_proc is the only version-proof way to get to exactly one of each.
-- ---------------------------------------------------------------------------

do $$
declare
  fn record;
begin
  for fn in
    select p.proname as name,
           pg_get_function_identity_arguments(p.oid) as args
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('submit_review_with_code', 'get_invite_code_preview')
  loop
    raise notice 'dropping public.% (%)', fn.name, fn.args;
    execute format('drop function if exists public.%I(%s)', fn.name, fn.args);
  end loop;
end $$;

-- Preview. Never consumes the code. Returns game_title because the review form
-- displays it next to the reviewer's name.
create function public.get_invite_code_preview(input_code text)
returns table (
  nickname text,
  role text,
  game_title text,
  discord_username text,
  avatar_url text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  select i.nickname,
         i.role,
         i.game_title,
         i.discord_username,
         i.avatar_url
  from public.invite_codes i
  where upper(i.code) = upper(trim(input_code))
    and i.used = false;
end;
$$;

revoke all on function public.get_invite_code_preview(text) from public;
grant execute on function public.get_invite_code_preview(text) to anon, authenticated;

-- Atomic one-time redemption.
--
-- Signature matches the client exactly:
--   rpc('submit_review_with_code', { input_code, input_review_text, input_ratings })
--
-- `for update` locks the invite row, so two browsers submitting the same code
-- at the same time cannot both succeed -- the second sees used = true.
create function public.submit_review_with_code(
  input_code text,
  input_review_text text,
  input_ratings jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  code_row public.invite_codes%rowtype;
  new_id uuid;
begin
  if trim(coalesce(input_review_text, '')) = '' then
    raise exception 'Review text cannot be empty.' using errcode = 'P0001';
  end if;

  -- The client clamps ratings to 0..5 in half steps, but a client is not a
  -- security boundary: this function is executable by anon. A non-array
  -- payload would otherwise be stored in a column the UI maps over.
  if jsonb_typeof(coalesce(input_ratings, '[]'::jsonb)) <> 'array' then
    raise exception 'Ratings must be a JSON array.' using errcode = 'P0001';
  end if;

  select *
  into code_row
  from public.invite_codes
  where upper(code) = upper(trim(input_code))
    and used = false
  for update;

  if not found then
    raise exception 'Invalid or already used invite code.' using errcode = 'P0001';
  end if;

  insert into public.reviews (
    nickname,
    discord_username,
    role,
    game_title,
    review_text,
    avatar_url,
    ratings,
    published
  )
  values (
    code_row.nickname,
    code_row.discord_username,
    code_row.role,
    code_row.game_title,
    trim(input_review_text),
    code_row.avatar_url,
    coalesce(input_ratings, '[]'::jsonb),
    false              -- stays hidden until you approve it in the admin panel
  )
  returning id into new_id;

  update public.invite_codes
  set used = true,
      used_at = now()
  where id = code_row.id
    and used = false;

  if not found then
    raise exception 'Invite code could not be consumed.' using errcode = 'P0001';
  end if;

  return new_id;
end;
$$;

revoke all on function public.submit_review_with_code(text, text, jsonb) from public;
grant execute on function public.submit_review_with_code(text, text, jsonb) to anon, authenticated;


-- ---------------------------------------------------------------------------
-- 10. Refresh PostgREST's schema cache so the new signatures are picked up
-- ---------------------------------------------------------------------------

notify pgrst, 'reload schema';


-- ---------------------------------------------------------------------------
-- 11. Verification
-- ---------------------------------------------------------------------------

-- Expect exactly TWO rows, one per function, with the signatures shown here:
--   get_invite_code_preview(input_code text)
--   submit_review_with_code(input_code text, input_review_text text, input_ratings jsonb)
-- If you see four, an old overload survived the drop in section 9.
select p.oid::regprocedure as function_signature
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('submit_review_with_code', 'get_invite_code_preview')
order by 1;

-- Expect every column the client writes. Anything missing means section 2 did
-- not run.
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name in ('projects', 'reviews', 'invite_codes')
order by table_name, ordinal_position;

-- Expect NO row here granting anon access to invite_codes. That table holds
-- client email addresses.
select policyname, cmd, roles
from pg_policies
where schemaname = 'public' and tablename = 'invite_codes'
order by policyname;

-- Expect the metrics row to exist.
select * from public.site_settings;

-- Expect one row per project, showing which description mode each is on.
-- Rows with an empty work_scope and their own text should read 'manual'.
select title,
       description_mode,
       coalesce(array_length(work_scope, 1), 0) as work_areas,
       left(details, 60) as description_start
from public.projects
order by pinned desc, sort_order;

-- ============================================================================
-- AFTER CREATING YOUR AUTH USER
--
-- Supabase dashboard -> Authentication -> Users -> add your account, copy its
-- UUID, then run:
--
--   insert into public.admin_users (user_id)
--   values ('YOUR-AUTH-USER-UUID')
--   on conflict (user_id) do nothing;
--
-- Without that row you can sign in but every admin policy denies you, and the
-- site will tell you the account has no admin privileges.
-- ============================================================================
