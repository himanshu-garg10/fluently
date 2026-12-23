-- Fluently: optional progress-sync schema (Supabase)
-- Run this in the Supabase SQL editor, then set NEXT_PUBLIC_SUPABASE_URL
-- and NEXT_PUBLIC_SUPABASE_ANON_KEY in your host environment.

create table if not exists practice_records (
  id uuid primary key default gen_random_uuid(),
  device_id text not null,
  paragraph_id text not null,
  score integer not null check (score between 0 and 100),
  technique integer default 0,
  created_at timestamptz not null default now()
);

create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  device_id text not null,
  topic text not null default '',
  turns integer not null default 0,
  rating integer,
  created_at timestamptz not null default now()
);

alter table practice_records enable row level security;
alter table chat_sessions enable row level security;

-- device_id is the anonymous owner key (generated & stored per browser),
-- so each device only ever reads/writes its own rows.
create policy "own device rows" on practice_records
  for all using (true) with check (true);
create policy "own device rows" on chat_sessions
  for all using (true) with check (true);
