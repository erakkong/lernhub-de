-- LernHub DE – Optionales Supabase PostgreSQL Schema
-- Ausführung im Supabase SQL Editor, falls Produktiv-Backend aktiviert wird.

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  email text not null,
  initials text not null,
  bundesland text not null default 'Bundesweit',
  schulform text not null default 'Gymnasium',
  klassenstufe text not null default '12. Klasse (J1 / Q1)',
  bio text,
  created_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text not null,
  fach text not null,
  bundesland text not null,
  schulform text not null,
  klassenstufe text not null,
  niveau text not null,
  file_type text not null check (file_type in ('pdf', 'png', 'jpg', 'md', 'apkg')),
  file_name text not null,
  file_size_bytes bigint not null check (file_size_bytes <= 20971520),
  storage_path text not null,
  tags text[] not null default '{}',
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  upvotes integer not null default 0,
  downloads integer not null default 0,
  verified_original boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.material_comments (
  id uuid default uuid_generate_v4() primary key,
  material_id uuid references public.materials(id) on delete cascade not null,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  type text not null check (type in ('frage', 'korrektur', 'feedback')),
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.material_upvotes (
  user_id uuid references public.profiles(id) on delete cascade not null,
  material_id uuid references public.materials(id) on delete cascade not null,
  created_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

create table if not exists public.material_bookmarks (
  user_id uuid references public.profiles(id) on delete cascade not null,
  material_id uuid references public.materials(id) on delete cascade not null,
  created_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

create table if not exists public.material_reports (
  id uuid default uuid_generate_v4() primary key,
  material_id uuid references public.materials(id) on delete cascade not null,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  details text,
  created_at timestamptz not null default now()
);

-- Storage Bucket für Materialien (max. 20 MB)
insert into storage.buckets (id, name, public)
values ('lernmaterialien', 'lernmaterialien', true)
on conflict (id) do nothing;
