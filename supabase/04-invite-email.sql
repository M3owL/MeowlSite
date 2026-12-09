-- ============================================================================
-- 04: People who are not on Discord
-- ============================================================================
--
-- WHY
--
-- An invite row is the only "person" record this project has: it holds the
-- identity (nickname / role / game title) and the one-time code that lets that
-- person submit feedback. Until now every identity field assumed a Discord
-- handle, so a client reachable only by email could not be recorded at all.
--
-- WHAT THIS DOES
--
--   1. invite_codes.email -- optional contact address on the pending invite.
--   2. A partial unique index on lower(email) for *unused* rows. One pending
--      invite per address; re-inviting after the code is used stays possible.
--   3. Admin-only RLS policies for invite_codes, created only if missing.
--
-- WHAT THIS DELIBERATELY DOES NOT DO
--
--   No `email` column on public.reviews. `reviews` is readable by `anon`
--   (that is how the public site shows testimonials), and Postgres RLS cannot
--   hide a single column -- only whole rows. Adding the address there would
--   publish every client's email in the public REST response, and revoking
--   column privileges would break `select('*')` for the site itself.
--
--   The address is therefore kept only on invite_codes, which is admin-only.
--   Used invite rows are never deleted, so the address survives redemption;
--   the admin panel simply hides used rows unless you ask to see them.
--
--   submit_review_with_code is left untouched on purpose. It works, and
--   recreating it is the exact operation that caused the overload bug in
--   01-fix-ambiguous-submit-rpc.sql. Nothing here needs it changed.
--
-- Safe to run more than once.
-- Run in the Supabase dashboard -> SQL Editor.
-- ============================================================================


-- ---------------------------------------------------------------------------
-- 1. Column
-- ---------------------------------------------------------------------------

alter table public.invite_codes add column if not exists email text;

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


-- ---------------------------------------------------------------------------
-- 3. Admin policies on invite_codes.
--    Created only when a policy of that name is missing, so an existing setup
--    is not duplicated. Permissive policies are OR-ed, so an over-broad policy
--    that already exists is NOT removed by this script -- check the output of
--    section 4 if you are unsure who can write to this table.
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
-- 4. Verification
-- ---------------------------------------------------------------------------

notify pgrst, 'reload schema';

-- Review this list. Anything granting INSERT or SELECT to `anon` lets the
-- public write or read invite rows -- including the email column -- and must
-- be removed.
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'invite_codes'
order by policyname;

-- Expect 1: the partial index exists.
select indexname
from pg_indexes
where schemaname = 'public' and tablename = 'invite_codes';
