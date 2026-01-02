-- Supabase schema for chat, rooms, wallets, transactions, moderation

-- rooms / memberships / messages
create table if not exists rooms (
  id bigserial primary key,
  name text not null,
  game_id text,
  is_public boolean default true,
  created_at timestamptz default now()
);

create table if not exists room_memberships (
  id bigserial primary key,
  room_id bigint references rooms(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text default 'member',
  created_at timestamptz default now()
);

create table if not exists messages (
  id bigserial primary key,
  room_id bigint references rooms(id) on delete cascade,
  user_id uuid references auth.users(id),
  content text not null,
  metadata jsonb,
  is_deleted boolean default false,
  created_at timestamptz default now()
);

create table if not exists moderation_logs (
  id bigserial primary key,
  message_id bigint references messages(id),
  room_id bigint references rooms(id),
  user_id uuid references auth.users(id),
  action text,
  reason text,
  score numeric,
  created_at timestamptz default now()
);

-- wallet
create table if not exists wallets (
  id bigserial primary key,
  user_id uuid references auth.users(id) unique,
  balance bigint default 0
);

create table if not exists transactions (
  id bigserial primary key,
  wallet_id bigint references wallets(id),
  amount bigint not null,
  kind text not null,
  meta jsonb,
  created_at timestamptz default now()
);

-- sample seed values (optional)
insert into rooms (name, game_id, is_public) values ('general','global',true) on conflict do nothing;
insert into rooms (name, game_id, is_public) values ('arena','arena',true) on conflict do nothing;

-- Vibe: posts, comments and preferences
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  username text,
  content text,
  image_url text,
  likes uuid[] default '{}',
  created_at timestamptz default now()
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  username text,
  content text,
  created_at timestamptz default now()
);

create table if not exists vibe_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  notify_likes boolean default true,
  notify_comments boolean default true,
  is_public boolean default true,
  blocked_users uuid[] default '{}'
);

-- create a public storage bucket for posts media (optional)
-- select * from storage.create_bucket('posts', { public: true });
