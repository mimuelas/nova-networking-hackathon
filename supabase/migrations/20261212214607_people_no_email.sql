-- Real people: only public professional data and city (reinet/CLAUDE.md, rule 3). No email column.
alter table public.people drop column if exists email;
