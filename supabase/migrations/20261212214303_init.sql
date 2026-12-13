-- ReiNet: initial schema.
-- people/sources/facts hold what we know about each person, every fact with its URL.
-- accounts/messages hold what the app used to keep in localStorage (account, session, onboarding, sent messages).
-- The browser (anon key + user token) only reads its own rows; the server uses the service role, which bypasses RLS.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- people
create table public.people (
  id           text primary key,                 -- room id (BuilderBase uuid, judge-*), dataset id (R004) or p-<uuid> for scraped people
  kind         text not null default 'external'
               check (kind in ('participant', 'judge', 'dataset', 'external')),
  simulated    boolean not null default false,   -- true for the challenge dataset: answers are simulated, never market figures
  aliases      text[] not null default '{}',     -- other ids of the same person: S-xxxxxxxx (engine), T-*/J-* (app), ...
  full_name    text not null,
  headline     text,
  role         text,
  company      text,
  city         text,
  country      text,
  team         text,
  bio          text,
  linkedin_url text,
  github_url   text,
  website_url  text,
  avatar_url   text,
  email        text,                             -- only when the person published it; never guessed
  roles        text[] not null default '{}',
  sectors      text[] not null default '{}',
  topics       text[] not null default '{}',
  offers       text[] not null default '{}',     -- what the person can give (may be inferred: the text says "Probable:")
  seeks        text[] not null default '{}',     -- what the person looks for
  profile      jsonb not null default '{}',      -- structured profile: experience, education, skills, languages, ...
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index people_aliases_idx on public.people using gin (aliases);
create index people_name_idx on public.people (lower(full_name));
create unique index people_linkedin_idx on public.people (lower(rtrim(linkedin_url, '/'))) where linkedin_url is not null;

-- ---------------------------------------------------------------- sources: one row per read of one source
create table public.sources (
  id          bigint generated always as identity primary key,
  person_id   text not null references public.people (id) on delete cascade,
  kind        text not null,                     -- linkedin, linkedin_posts, github, web, builderbase, dataset, engine, firecrawl, apify, unipile, nova, manual...
  url         text not null default '',          -- where it was read ('' when the source has no address, e.g. a file of the kit)
  tool        text,                              -- what read it: script, scraper or agent
  fetched_at  timestamptz not null default now(),
  raw         jsonb not null default '{}',       -- the answer as it came
  created_at  timestamptz not null default now(),
  unique (person_id, kind, url)
);
create index sources_person_idx on public.sources (person_id);

-- ---------------------------------------------------------------- facts: one datum, with its URL and why we believe it
create table public.facts (
  id          bigint generated always as identity primary key,
  person_id   text not null references public.people (id) on delete cascade,
  source_id   bigint references public.sources (id) on delete cascade,
  category    text not null,                     -- experience, education, certification, skill, language, project, publication, talk, press,
                                                 -- hackathon, award, post, website, profile, organization, contact, now, summary, doubtful...
  label       text not null,                     -- the fact in one line
  detail      text,
  url         text,                              -- where anyone can check it
  evidence    text,                              -- why this is that person
  confidence  text not null default 'confirmed' check (confidence in ('confirmed', 'inferred', 'doubtful')),
  happened_on text,                              -- date as the source gives it ("2026-07", "hace 2 semanas")
  data        jsonb not null default '{}',       -- the whole item
  created_at  timestamptz not null default now()
);
create index facts_person_idx on public.facts (person_id, category);
create index facts_source_idx on public.facts (source_id);

-- ---------------------------------------------------------------- accounts: one per signed-in user
create table public.accounts (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  name         text,
  picture      text,
  is_anonymous boolean not null default false,   -- entered by picking a name, without Google
  app_pid      text,                             -- the profile id the front works with (R004, T-MIGUEL, a people.id...)
  person_id    text references public.people (id) on delete set null,   -- resolved from app_pid by trigger
  onboarding   jsonb not null default '{}',      -- per profile: cv, aim, goals, ways, tools, notify
  progress     jsonb not null default '{}',      -- deck positions and bridge flows
  tips         jsonb not null default '{}',      -- coach marks already seen
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index accounts_person_idx on public.accounts (person_id);

-- ---------------------------------------------------------------- messages: what the person sent from the app
create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  account_id uuid not null default auth.uid() references public.accounts (id) on delete cascade,
  app_pid    text not null,                      -- the profile the person was acting as
  kind       text not null check (kind in ('mensaje', 'cafe', 'evento', 'presentacion')),
  to_ref     text,                               -- id of the person or card it went to, when there is one
  to_name    text,
  detail     text,                               -- channel, slot, reminders: the line the app shows
  status     text not null default 'sent',
  payload    jsonb not null default '{}',        -- the entry exactly as the app keeps it
  sent_at    timestamptz not null default now()
);
create index messages_account_idx on public.messages (account_id, sent_at);

-- ---------------------------------------------------------------- triggers
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger people_touch before update on public.people
  for each row execute function public.touch_updated_at();
create trigger accounts_touch before update on public.accounts
  for each row execute function public.touch_updated_at();

-- A new auth user gets its account row; email, name and photo come from the provider.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.accounts (id, email, name, picture, is_anonymous)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    coalesce(new.is_anonymous, false)
  )
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- The front only writes app_pid; the person row is looked up by id or alias.
create or replace function public.resolve_account_person() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.app_pid is null then
    new.person_id := null;
  elsif tg_op = 'INSERT' or new.app_pid is distinct from old.app_pid then
    select p.id into new.person_id
      from public.people p
     where p.id = new.app_pid or new.app_pid = any (p.aliases)
     order by (p.id = new.app_pid) desc
     limit 1;
  end if;
  return new;
end $$;

create trigger accounts_resolve_person before insert or update of app_pid on public.accounts
  for each row execute function public.resolve_account_person();

-- ---------------------------------------------------------------- row level security
alter table public.people   enable row level security;
alter table public.sources  enable row level security;
alter table public.facts    enable row level security;
alter table public.accounts enable row level security;
alter table public.messages enable row level security;

-- people, sources and facts: a signed-in user reads only the person linked to their account.
-- Everything else about other people is served by the backend (service role).
create policy "own person" on public.people for select to authenticated
  using (id = (select a.person_id from public.accounts a where a.id = (select auth.uid())));
create policy "own sources" on public.sources for select to authenticated
  using (person_id = (select a.person_id from public.accounts a where a.id = (select auth.uid())));
create policy "own facts" on public.facts for select to authenticated
  using (person_id = (select a.person_id from public.accounts a where a.id = (select auth.uid())));

create policy "own account: read" on public.accounts for select to authenticated
  using (id = (select auth.uid()));
create policy "own account: update" on public.accounts for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own messages: read" on public.messages for select to authenticated
  using (account_id = (select auth.uid()));
create policy "own messages: insert" on public.messages for insert to authenticated
  with check (account_id = (select auth.uid()));
create policy "own messages: update" on public.messages for update to authenticated
  using (account_id = (select auth.uid())) with check (account_id = (select auth.uid()));
create policy "own messages: delete" on public.messages for delete to authenticated
  using (account_id = (select auth.uid()));

-- Grants: nothing for visitors without a session; signed-in users only what the policies above cover.
revoke all on public.people, public.sources, public.facts, public.accounts, public.messages from anon, authenticated;
grant select on public.people, public.sources, public.facts, public.accounts to authenticated;
-- email, person_id and is_anonymous are set by the triggers, never by the browser
grant update (name, picture, app_pid, onboarding, progress, tips, last_seen_at) on public.accounts to authenticated;
grant select, insert, update, delete on public.messages to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.resolve_account_person() from public, anon, authenticated;
