-- CHARTBOOK social features upgrade. Run this AFTER public/supabase-setup.sql.
create table if not exists public.chartbook_profiles (
  display_name text primary key check(char_length(display_name) between 1 and 40),
  bio text not null default '' check(char_length(bio)<=300),
  updated_at timestamptz not null default now()
);
create table if not exists public.chartbook_notifications (
  id uuid primary key default gen_random_uuid(),
  owner_name text not null,
  actor_name text not null default 'CHARTBOOK',
  notification_type text not null,
  message text not null,
  reference_id text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.chartbook_saved_posts (
  id uuid primary key default gen_random_uuid(),
  owner_name text not null,
  post_id uuid not null references public.chartbook_posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(owner_name,post_id)
);
create table if not exists public.chartbook_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check(char_length(name) between 2 and 60),
  description text not null default '' check(char_length(description)<=240),
  created_by text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.chartbook_group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.chartbook_groups(id) on delete cascade,
  member_name text not null,
  joined_at timestamptz not null default now(),
  unique(group_id,member_name)
);
create table if not exists public.chartbook_group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.chartbook_groups(id) on delete cascade,
  sender_name text not null,
  body text not null check(char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists chartbook_notifications_owner_idx on public.chartbook_notifications(owner_name,created_at desc);
create index if not exists chartbook_saved_owner_idx on public.chartbook_saved_posts(owner_name,created_at desc);
create index if not exists chartbook_group_messages_idx on public.chartbook_group_messages(group_id,created_at);
alter table public.chartbook_profiles enable row level security;
alter table public.chartbook_notifications enable row level security;
alter table public.chartbook_saved_posts enable row level security;
alter table public.chartbook_groups enable row level security;
alter table public.chartbook_group_members enable row level security;
alter table public.chartbook_group_messages enable row level security;
drop policy if exists chartbook_profiles_read on public.chartbook_profiles;
create policy chartbook_profiles_read on public.chartbook_profiles for select to anon using(true);
drop policy if exists chartbook_profiles_insert on public.chartbook_profiles;
create policy chartbook_profiles_insert on public.chartbook_profiles for insert to anon with check(true);
drop policy if exists chartbook_profiles_update on public.chartbook_profiles;
create policy chartbook_profiles_update on public.chartbook_profiles for update to anon using(true) with check(true);
drop policy if exists chartbook_notifications_read on public.chartbook_notifications;
create policy chartbook_notifications_read on public.chartbook_notifications for select to anon using(true);
drop policy if exists chartbook_notifications_insert on public.chartbook_notifications;
create policy chartbook_notifications_insert on public.chartbook_notifications for insert to anon with check(true);
drop policy if exists chartbook_notifications_update on public.chartbook_notifications;
create policy chartbook_notifications_update on public.chartbook_notifications for update to anon using(true) with check(true);
drop policy if exists chartbook_saved_read on public.chartbook_saved_posts;
create policy chartbook_saved_read on public.chartbook_saved_posts for select to anon using(true);
drop policy if exists chartbook_saved_insert on public.chartbook_saved_posts;
create policy chartbook_saved_insert on public.chartbook_saved_posts for insert to anon with check(true);
drop policy if exists chartbook_saved_delete on public.chartbook_saved_posts;
create policy chartbook_saved_delete on public.chartbook_saved_posts for delete to anon using(true);
drop policy if exists chartbook_groups_read on public.chartbook_groups;
create policy chartbook_groups_read on public.chartbook_groups for select to anon using(true);
drop policy if exists chartbook_groups_insert on public.chartbook_groups;
create policy chartbook_groups_insert on public.chartbook_groups for insert to anon with check(true);
drop policy if exists chartbook_members_read on public.chartbook_group_members;
create policy chartbook_members_read on public.chartbook_group_members for select to anon using(true);
drop policy if exists chartbook_members_insert on public.chartbook_group_members;
create policy chartbook_members_insert on public.chartbook_group_members for insert to anon with check(true);
drop policy if exists chartbook_members_delete on public.chartbook_group_members;
create policy chartbook_members_delete on public.chartbook_group_members for delete to anon using(true);
drop policy if exists chartbook_group_messages_read on public.chartbook_group_messages;
create policy chartbook_group_messages_read on public.chartbook_group_messages for select to anon using(true);
drop policy if exists chartbook_group_messages_insert on public.chartbook_group_messages;
create policy chartbook_group_messages_insert on public.chartbook_group_messages for insert to anon with check(true);
create or replace function public.chartbook_notify_post_comment() returns trigger language plpgsql security definer set search_path=public as $$
declare target text;
begin
  select author_name into target from public.chartbook_posts where id=NEW.post_id;
  if target is not null and target<>NEW.author_name then
    insert into public.chartbook_notifications(owner_name,actor_name,notification_type,message,reference_id)
    values(target,NEW.author_name,'comment','commented on your post',NEW.post_id::text);
  end if;
  return NEW;
end $$;
drop trigger if exists chartbook_comment_notification on public.chartbook_comments;
create trigger chartbook_comment_notification after insert on public.chartbook_comments for each row execute function public.chartbook_notify_post_comment();
create or replace function public.chartbook_notify_post_reaction() returns trigger language plpgsql security definer set search_path=public as $$
declare target text;
begin
  select author_name into target from public.chartbook_posts where id=NEW.post_id;
  if target is not null and target<>NEW.display_name then
    insert into public.chartbook_notifications(owner_name,actor_name,notification_type,message,reference_id)
    values(target,NEW.display_name,'reaction','liked your post',NEW.post_id::text);
  end if;
  return NEW;
end $$;
drop trigger if exists chartbook_reaction_notification on public.chartbook_reactions;
create trigger chartbook_reaction_notification after insert on public.chartbook_reactions for each row execute function public.chartbook_notify_post_reaction();
create or replace function public.chartbook_notify_direct_message() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if NEW.sender_name<>NEW.recipient_name then
    insert into public.chartbook_notifications(owner_name,actor_name,notification_type,message,reference_id)
    values(NEW.recipient_name,NEW.sender_name,'message','sent you a message',NEW.id::text);
  end if;
  return NEW;
end $$;
drop trigger if exists chartbook_message_notification on public.chartbook_messages;
create trigger chartbook_message_notification after insert on public.chartbook_messages for each row execute function public.chartbook_notify_direct_message();
create or replace function public.chartbook_notify_group_message() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.chartbook_notifications(owner_name,actor_name,notification_type,message,reference_id)
  select member_name,NEW.sender_name,'group_message','posted in a group you joined',NEW.group_id::text
  from public.chartbook_group_members
  where group_id=NEW.group_id and member_name<>NEW.sender_name;
  return NEW;
end $$;
drop trigger if exists chartbook_group_message_notification on public.chartbook_group_messages;
create trigger chartbook_group_message_notification after insert on public.chartbook_group_messages for each row execute function public.chartbook_notify_group_message();