-- Agent state per user, server only (the chat endpoint and its connectors): Telegram link, transcripts...
-- RLS on with no policies: only the service role reads or writes it.
create table public.agent_state (
  user_id    uuid not null references auth.users (id) on delete cascade,
  key        text not null,                      -- 'telegram', 'telegram_link', 'chat:telegram', 'chat:web'...
  value      jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
create index agent_state_chat_idx on public.agent_state ((value ->> 'chat_id')) where key = 'telegram';
create index agent_state_code_idx on public.agent_state ((value ->> 'code')) where key = 'telegram_link';

create trigger agent_state_touch before update on public.agent_state
  for each row execute function public.touch_updated_at();

alter table public.agent_state enable row level security;
revoke all on public.agent_state from anon, authenticated;
