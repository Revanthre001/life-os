-- Run this in your Supabase SQL Editor (supabase.com > your project > SQL Editor)

-- Game state table - stores all player data as JSON
create table if not exists game_state (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  player jsonb not null default '{}',
  quests jsonb not null default '[]',
  skills jsonb not null default '[]',
  achievements jsonb not null default '[]',
  daily_logs jsonb not null default '[]',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable Row Level Security
alter table game_state enable row level security;

-- Users can only access their own data
create policy "Users can view own data"
  on game_state for select
  using (auth.uid() = user_id);

create policy "Users can insert own data"
  on game_state for insert
  with check (auth.uid() = user_id);

create policy "Users can update own data"
  on game_state for update
  using (auth.uid() = user_id);

create policy "Users can delete own data"
  on game_state for delete
  using (auth.uid() = user_id);
