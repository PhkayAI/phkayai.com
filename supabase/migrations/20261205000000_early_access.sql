-- Early access sign-ups.
-- The browser has no direct access to the table: it can only call join_early_access().

create table if not exists public.early_access_signups (
  id         bigint generated always as identity primary key,
  email      text not null unique,
  created_at timestamptz not null default now(),
  constraint early_access_email_normalized check (email = lower(btrim(email))),
  constraint early_access_email_valid check (
    char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
  )
);

-- RLS on with no policies, and no grants: anon cannot read, insert, update or delete.
alter table public.early_access_signups enable row level security;
revoke all on table public.early_access_signups from anon, authenticated;

-- Checks uniqueness and inserts in one atomic statement, so concurrent submits cannot race.
create or replace function public.join_early_access(p_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if char_length(v_email) > 254
     or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$' then
    return 'invalid';
  end if;

  insert into public.early_access_signups (email)
  values (v_email)
  on conflict (email) do nothing;

  if found then
    return 'joined';
  end if;
  return 'duplicate';
end;
$$;

revoke all on function public.join_early_access(text) from public;
grant execute on function public.join_early_access(text) to anon, authenticated;

-- Make the new function visible to the REST API immediately.
notify pgrst, 'reload schema';
