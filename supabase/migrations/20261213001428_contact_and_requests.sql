-- Preferred contact channel and match requests (double yes).
-- accounts.contact: how the person wants to be contacted, { canal: linkedin|email|telefono|whatsapp, valor }.
--   Only the owner reads it from the browser; the server hands it to someone else only after both said yes.
-- requests: one person's agent asks another for a conversation. Written only by the server (api/requests.js).

alter table public.accounts add column if not exists contact jsonb not null default '{}';
grant update (contact) on public.accounts to authenticated;

create table public.requests (
  id          uuid primary key default gen_random_uuid(),
  from_user   uuid not null references auth.users (id) on delete cascade,
  from_pid    text not null default '',            -- profile the requester was acting as
  from_name   text not null default '',
  to_user     uuid references auth.users (id) on delete cascade,   -- null when the person is not on ReiNet yet
  to_ref      text not null,                        -- the person's id in the app (S-..., V-..., a people.id) or their public URL
  to_name     text not null default '',
  to_url      text,                                 -- public profile, the only thing shown when they are not a user
  motivo      text not null default '',             -- why the agent picked them, as the requester's agent wrote it
  status      text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'invited')),
  created_at  timestamptz not null default now(),
  answered_at timestamptz
);
create index requests_from_idx on public.requests (from_user, created_at desc);
create index requests_to_idx on public.requests (to_user, created_at desc);

alter table public.requests enable row level security;
create policy "own requests: read" on public.requests for select to authenticated
  using (from_user = (select auth.uid()) or to_user = (select auth.uid()));
revoke all on public.requests from anon, authenticated;
grant select on public.requests to authenticated;
