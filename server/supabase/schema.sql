-- =============================================================================
-- JanSeva 360 - Supabase PostgreSQL Schema & Storage Setup
-- =============================================================================

create extension if not exists pgcrypto;

-- 1. Users table (Citizens & Municipal Admins)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text not null default '',
  password_hash text not null,
  role text not null default 'citizen' check (role in ('citizen', 'admin')),
  ward text not null default 'Connaught Place Ward 12',
  department text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (lower(email));
create index if not exists idx_users_role on public.users (role);

-- 2. Complaints table
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  tracking_id text not null unique,
  citizen_id uuid references public.users (id) on delete set null,
  citizen_name text not null,
  citizen_email text not null,
  citizen_phone text not null,
  title text not null,
  description text not null,
  category text not null check (
    category in (
      'Road Damage & Potholes',
      'Garbage & Sanitation',
      'Water Leakage',
      'Broken Streetlights',
      'Drainage & Sewage',
      'Public Infrastructure'
    )
  ),
  priority text not null default 'Medium' check (
    priority in ('Low', 'Medium', 'High', 'Critical')
  ),
  status text not null default 'Submitted' check (
    status in ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved')
  ),
  assigned_department text not null default 'Pending Assignment',
  location jsonb not null default '{}'::jsonb,
  image_url text not null default '',
  admin_remarks text not null default 'Complaint registered and queued for municipal verification.',
  upvotes integer not null default 1,
  ai_insights jsonb not null default '{}'::jsonb,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_complaints_tracking_id on public.complaints (upper(tracking_id));
create index if not exists idx_complaints_citizen_id on public.complaints (citizen_id);
create index if not exists idx_complaints_citizen_email on public.complaints (lower(citizen_email));
create index if not exists idx_complaints_status on public.complaints (status);
create index if not exists idx_complaints_category on public.complaints (category);
create index if not exists idx_complaints_created_at on public.complaints (created_at desc);

-- 3. Automatic updated_at trigger with locked search_path
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_complaints_updated_at on public.complaints;
create trigger trg_complaints_updated_at
  before update on public.complaints
  for each row
  execute function public.set_updated_at();

-- 4. Row Level Security (RLS)
-- Express API uses SUPABASE_SERVICE_ROLE_KEY after verifying JWT & role permissions.
-- Explicit deny policies prevent direct anon/authenticated Data API access to private PII/hashes.
alter table public.users enable row level security;
alter table public.complaints enable row level security;

drop policy if exists "No direct client access to users" on public.users;
create policy "No direct client access to users"
  on public.users
  for all
  to anon, authenticated
  using (false)
  with check (false);

drop policy if exists "No direct client access to complaints" on public.complaints;
create policy "No direct client access to complaints"
  on public.complaints
  for all
  to anon, authenticated
  using (false)
  with check (false);

-- 5. Storage bucket for civic complaint photo evidence
insert into storage.buckets (id, name, public)
values ('complaint-images', 'complaint-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read complaint images" on storage.objects;
create policy "Public read complaint images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'complaint-images');
