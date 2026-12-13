-- Profile photos of anyone ReiNet has looked up (room or not), by LinkedIn slug, so a list of people shows faces
-- without reading each profile again. Server only: RLS on with no policies.
create table public.photos (
  slug     text primary key,                    -- linkedin.com/in/<slug>, lower case and unquoted
  url      text not null,                       -- the photo (LinkedIn CDN; its address carries its own expiry)
  read_at  timestamptz not null default now()
);
alter table public.photos enable row level security;
revoke all on public.photos from anon, authenticated;
