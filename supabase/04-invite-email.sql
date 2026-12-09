-- ============================================================================
-- 04: People who are not on Discord
-- ============================================================================
--
-- WHY
--
-- An invite row is the only "person" record this project has: it holds the
-- identity (nickname / role / game title) and the one-time code that lets that
-- person submit feedback. Until now every identity field assumed a Discord
-- handle, so a client reachable only by email could not be recorded -- and the
-- email was lost the moment the code was redeemed, because the redemption RPC
-- copied `discord_username` but nothing else.
--
-- WHAT THIS DOES
--
--   1. invite_codes.email  -- optional contact address for the pending invite.
--   2. reviews.email       -- carried over on redemption, so the address
--                             survives after the code is consumed.
--   3. A partial unique index on lower(email) for *unused* rows. One pending
--      invite per address; re-inviting after the code is used stays possible.
--   4. Recreates submit_review_with_code with the SAME signature
--      (text, text, jsonb) so no new overload can appear -- the failure mode
--      documented in 01-fix-ambiguous-submit-rpc.sql.
--   5. Admin-only RLS policies for invite_codes, created only if missing.
--
-- Safe to run more than once.
-- Run in the Supabase dashboard -> SQL Editor.
-- ============================================================================


-- ---------------------------------------------------------------------------
-- 1. Columns
-- ---------------------------------------------------------------------------

alter table public.invite_codes add column if not exists email text;
alter table public.reviews      add column if not exists email text;

-- Reject obvious garbage at the database level too. The app validates first;
-- this is the backstop for rows written by hand in the dashboard.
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


-- ---------------------------------------------------------------------------
-- 2. One pending invite per email address
--    Partial index: only unused rows are constrained, so a client can be
--    invited again later. lower(email) makes it case-insensitive.
-- ---------------------------------------------------------------------------

create unique index if not exists invite_codes_pending_email_key
  on public.invite_codes (lower(email))
  where email is not null and used = false;

-- Same address twice in one submission history would be a data-entry mistake,
-- but it is not fatal -- no constraint on reviews.


-- ---------------------------------------------------------------------------
-- 3. Redemption RPC, recreated with email propagation.
--    Signature is unchanged on purpose; see the header of 01-*.sql for why a
--    changed parameter list here would resurrect the ambiguity bug.
-- ---------------------------------------------------------------------------

drop function if exists public.submit_review_with_code(text, text, jsonb);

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
    email,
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
    code_row.email,
    code_row.role,
    code_row.game_title,
    trim(input_review_text),
    code_row.avatar_url,
    coalesce(input_ratings, '[]'::jsonb),
    false              -- stays hidden until approved in the admin panel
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

do $$
declare
  target text;
begin
  foreach target in array array['anon', 'authenticated']
  loop
    if exists (select 1 from pg_roles where rolname = target) then
      execute format(
        'grant execute on function public.submit_review_with_code(text, text, jsonb) to %I',
        target
      );
    end if;
  end loop;
end $$;


-- ---------------------------------------------------------------------------
-- 4. Admin policies on invite_codes.
--    Created only when a policy of that name is missing, so an existing setup
--    is not duplicated. Permissive policies are OR-ed, so an over-broad policy
--    that already exists is NOT removed by this script -- check the output of
--    section 5 if you are unsure who can write to this table.
-- ---------------------------------------------------------------------------

alter table public.invite_codes enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'invite_codes'
      and policyname = 'Admins can read invite codes'
  ) then
    create policy "Admins can read invite codes"
      on public.invite_codes for select
      using (exists (select 1 from public.admin_users where admin_users.user_id = auth.uid()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'invite_codes'
      and policyname = 'Admins can insert invite codes'
  ) then
    create policy "Admins can insert invite codes"
      on public.invite_codes for insert
      with check (exists (select 1 from public.admin_users where admin_users.user_id = auth.uid()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'invite_codes'
      and policyname = 'Admins can delete invite codes'
  ) then
    create policy "Admins can delete invite codes"
      on public.invite_codes for delete
      using (exists (select 1 from public.admin_users where admin_users.user_id = auth.uid()));
  end if;
end $$;

grant select, insert, delete on public.invite_codes to authenticated;


-- ---------------------------------------------------------------------------
-- 5. Verification
-- ---------------------------------------------------------------------------

notify pgrst, 'reload schema';

-- Expect exactly one row.
select p.oid::regprocedure as redemption_function
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'submit_review_with_code';

-- Review this list. Anything granting INSERT or SELECT to `anon` lets the
-- public write or read invite rows and must be removed.
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'invite_codes'
order by policyname;
