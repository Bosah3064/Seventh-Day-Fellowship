-- Seventh Day Fellowship – Design & Media Portal
-- Complete Supabase PostgreSQL Schema, RLS Policies & Storage Setup
-- Run this script once in the Supabase Dashboard -> SQL Editor.

-- 1. Profiles / Portal Users (linked to auth.users)
create table if not exists public.portal_users (
  uid text primary key,
  email text not null unique,
  display_name text not null,
  role text not null default 'VIEWER' check (role in ('ADMIN', 'MEDIA_TEAM', 'VIEWER')),
  department text default 'General',
  avatar_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

-- 2. Church Branding & Settings
create table if not exists public.church_settings (
  id text primary key default 'primary',
  church_name text not null default 'Seventh Day Fellowship',
  tagline text not null default 'Worship • Grow • Serve',
  official_logo_url text not null default '/assets/sdf-logo.jpg',
  primary_platform text not null default 'TikTok Live & YouTube',
  website_or_handle text not null default '@SeventhDayFellowship',
  contact_email text not null default 'media@seventhdayfellowship.org',
  allow_public_share_links boolean not null default true,
  default_worship_time text not null default '5:00 AM – 2:00 PM (EAT)',
  updated_at timestamptz not null default now()
);

-- 3. Templates
create table if not exists public.templates (
  id text primary key,
  name text not null,
  category text not null,
  template_category text not null,
  layout_variant text not null,
  description text not null,
  recommended_dimensions text not null,
  accent_swatch text not null,
  surface_swatch text not null,
  default_config jsonb not null,
  is_approved boolean not null default true,
  is_sample boolean not null default false,
  tags text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 4. Poster Designs
create table if not exists public.designs (
  id text primary key,
  title text not null,
  category text not null,
  template_id text not null,
  dimensions jsonb not null,
  form_data jsonb not null,
  editor_config jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'final', 'approved')),
  created_by text not null,
  created_by_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  public_share_enabled boolean not null default false,
  public_share_slug text,
  is_sample boolean not null default false
);

-- 5. Media Assets
create table if not exists public.media_items (
  id text primary key,
  name text not null,
  category text not null,
  url text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  uploaded_by text not null,
  uploaded_at timestamptz not null default now(),
  is_sample boolean not null default false
);

-- 6. Activity Audit Log
create table if not exists public.activities (
  id text primary key,
  action text not null,
  target_title text not null,
  actor_name text not null,
  actor_role text not null,
  category text,
  timestamp timestamptz not null default now()
);

-- Helper Role Functions for RLS
create or replace function public.current_portal_role()
returns text
language sql
stable
security definer
as $$
  select role from public.portal_users
  where uid = auth.uid()::text and active = true
  limit 1;
$$;

create or replace function public.is_portal_admin()
returns boolean
language sql
stable
security definer
as $$
  select coalesce(public.current_portal_role() = 'ADMIN', false);
$$;

create or replace function public.is_portal_media_or_admin()
returns boolean
language sql
stable
security definer
as $$
  select coalesce(public.current_portal_role() in ('ADMIN', 'MEDIA_TEAM'), false);
$$;

-- Enable Row Level Security
alter table public.portal_users enable row level security;
alter table public.church_settings enable row level security;
alter table public.templates enable row level security;
alter table public.designs enable row level security;
alter table public.media_items enable row level security;
alter table public.activities enable row level security;

-- portal_users policies
drop policy if exists "Users read own or admin all" on public.portal_users;
create policy "Users read own or admin all" on public.portal_users
  for select using (auth.uid()::text = uid or public.is_portal_admin());

drop policy if exists "Users self-register as viewer" on public.portal_users;
create policy "Users self-register as viewer" on public.portal_users
  for insert with check (auth.uid()::text = uid and role = 'VIEWER' and active = true);

drop policy if exists "Admins manage users" on public.portal_users;
create policy "Admins manage users" on public.portal_users
  for all using (public.is_portal_admin());

-- church_settings policies
drop policy if exists "Public read church settings" on public.church_settings;
create policy "Public read church settings" on public.church_settings
  for select using (true);

drop policy if exists "Admin write church settings" on public.church_settings;
create policy "Admin write church settings" on public.church_settings
  for all using (public.is_portal_admin());

-- templates policies
drop policy if exists "Read approved templates or admin all" on public.templates;
create policy "Read approved templates or admin all" on public.templates
  for select using (is_approved = true or public.is_portal_admin());

drop policy if exists "Admin manage templates" on public.templates;
create policy "Admin manage templates" on public.templates
  for all using (public.is_portal_admin());

-- designs policies
drop policy if exists "Read designs by role or public share" on public.designs;
create policy "Read designs by role or public share" on public.designs
  for select using (
    (public_share_enabled = true and exists (
      select 1 from public.church_settings cs where cs.id = 'primary' and cs.allow_public_share_links = true
    ))
    or public.is_portal_admin()
    or created_by = auth.uid()::text
    or (auth.uid() is not null and status = 'approved')
  );

drop policy if exists "Create designs for media team and admin" on public.designs;
create policy "Create designs for media team and admin" on public.designs
  for insert with check (
    public.is_portal_media_or_admin()
    and created_by = auth.uid()::text
  );

drop policy if exists "Update own designs or admin any" on public.designs;
create policy "Update own designs or admin any" on public.designs
  for update using (
    public.is_portal_admin()
    or (public.is_portal_media_or_admin() and created_by = auth.uid()::text)
  );

drop policy if exists "Delete own designs or admin any" on public.designs;
create policy "Delete own designs or admin any" on public.designs
  for delete using (
    public.is_portal_admin()
    or (public.is_portal_media_or_admin() and created_by = auth.uid()::text)
  );

-- media_items policies
drop policy if exists "Authenticated read media" on public.media_items;
create policy "Authenticated read media" on public.media_items
  for select using (auth.uid() is not null);

drop policy if exists "Media team and admin manage media" on public.media_items;
create policy "Media team and admin manage media" on public.media_items
  for all using (public.is_portal_media_or_admin());

-- activities policies
drop policy if exists "Authenticated read activities" on public.activities;
create policy "Authenticated read activities" on public.activities
  for select using (auth.uid() is not null);

drop policy if exists "Media team and admin insert activities" on public.activities;
create policy "Media team and admin insert activities" on public.activities
  for insert with check (public.is_portal_media_or_admin());

-- Storage Bucket for SDF Media
insert into storage.buckets (id, name, public)
values ('sdf-media', 'sdf-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read sdf-media" on storage.objects;
create policy "Public read sdf-media" on storage.objects
  for select using (bucket_id = 'sdf-media');

drop policy if exists "Media team upload sdf-media" on storage.objects;
create policy "Media team upload sdf-media" on storage.objects
  for insert with check (bucket_id = 'sdf-media' and public.is_portal_media_or_admin());

drop policy if exists "Media team delete sdf-media" on storage.objects;
create policy "Media team delete sdf-media" on storage.objects
  for delete using (bucket_id = 'sdf-media' and public.is_portal_media_or_admin());
