-- What happens after a request: one reminder, an agreed time with confirmation, and "was it useful?".
-- requests gets the reminder and the meeting; the answers to "was it useful?" live in their own table that
-- only the server reads, so neither side sees what the other answered.

alter table public.requests
  add column if not exists reminded_at timestamptz,   -- the single reminder of a pending request
  add column if not exists meet_at     timestamptz,   -- time both agreed to talk (optional)
  add column if not exists meet_by     uuid,          -- who proposed it
  add column if not exists meet_ok     boolean not null default false,  -- the other side confirmed
  add column if not exists nudged_at   timestamptz,   -- day-before notice sent (api/requests.js?tick=1)
  add column if not exists asked_at    timestamptz;   -- "was it useful?" already asked by notice

create table if not exists public.request_feedback (
  request_id uuid not null references public.requests (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  answer     text not null check (answer in ('si', 'no', 'plantado')),  -- plantado: the other did not show up
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);
alter table public.request_feedback enable row level security;
revoke all on public.request_feedback from anon, authenticated;
