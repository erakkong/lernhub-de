-- LernHub DE – Vollständiges, idempotentes Supabase PostgreSQL Schema
-- Diesen gesamten Block im Supabase SQL Editor einfügen und auf "Run" klicken.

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
  author_initials text not null default 'LH',
  author_school_info text not null default '',
  markdown_content text,
  anki_cards jsonb,
  upvotes integer not null default 0,
  downloads integer not null default 0,
  verified_original boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.materials add column if not exists author_initials text not null default 'LH';
alter table public.materials add column if not exists author_school_info text not null default '';
alter table public.materials add column if not exists markdown_content text;
alter table public.materials add column if not exists anki_cards jsonb;

create table if not exists public.material_comments (
  id uuid default uuid_generate_v4() primary key,
  material_id uuid references public.materials(id) on delete cascade not null,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  author_initials text not null default 'LH',
  type text not null check (type in ('frage', 'korrektur', 'feedback')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.material_comments add column if not exists author_initials text not null default 'LH';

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

-- Row Level Security (RLS) aktivieren
alter table public.profiles enable row level security;
alter table public.materials enable row level security;
alter table public.material_comments enable row level security;
alter table public.material_upvotes enable row level security;
alter table public.material_bookmarks enable row level security;
alter table public.material_reports enable row level security;

-- Policies: Profiles
drop policy if exists "Öffentliches Lesen von Profilen" on public.profiles;
create policy "Öffentliches Lesen von Profilen"
  on public.profiles for select using (true);

drop policy if exists "Eigenes Profil anlegen" on public.profiles;
create policy "Eigenes Profil anlegen"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Eigenes Profil bearbeiten" on public.profiles;
create policy "Eigenes Profil bearbeiten"
  on public.profiles for update using (auth.uid() = id);

-- Policies: Materials
drop policy if exists "Öffentliches Lesen von Lernzetteln" on public.materials;
create policy "Öffentliches Lesen von Lernzetteln"
  on public.materials for select using (true);

drop policy if exists "Eingeloggte Nutzer können Lernzettel hochladen" on public.materials;
create policy "Eingeloggte Nutzer können Lernzettel hochladen"
  on public.materials for insert with check (auth.uid() = author_id);

drop policy if exists "Autoren können eigene Lernzettel aktualisieren" on public.materials;
create policy "Autoren können eigene Lernzettel aktualisieren"
  on public.materials for update using (auth.uid() = author_id);

drop policy if exists "Autoren können eigene Lernzettel löschen" on public.materials;
create policy "Autoren können eigene Lernzettel löschen"
  on public.materials for delete using (auth.uid() = author_id);

-- Policies: Comments
drop policy if exists "Öffentliches Lesen von Kommentaren" on public.material_comments;
create policy "Öffentliches Lesen von Kommentaren"
  on public.material_comments for select using (true);

drop policy if exists "Eingeloggte Nutzer können kommentieren" on public.material_comments;
create policy "Eingeloggte Nutzer können kommentieren"
  on public.material_comments for insert with check (auth.uid() = author_id);

-- Policies: Upvotes
drop policy if exists "Öffentliches Lesen von Upvotes" on public.material_upvotes;
create policy "Öffentliches Lesen von Upvotes"
  on public.material_upvotes for select using (true);

drop policy if exists "Eigene Upvotes verwalten" on public.material_upvotes;
create policy "Eigene Upvotes verwalten"
  on public.material_upvotes for insert with check (auth.uid() = user_id);

drop policy if exists "Eigene Upvotes entfernen" on public.material_upvotes;
create policy "Eigene Upvotes entfernen"
  on public.material_upvotes for delete using (auth.uid() = user_id);

-- Policies: Bookmarks
drop policy if exists "Eigene Merkliste lesen" on public.material_bookmarks;
create policy "Eigene Merkliste lesen"
  on public.material_bookmarks for select using (auth.uid() = user_id);

drop policy if exists "Zur eigenen Merkliste hinzufügen" on public.material_bookmarks;
create policy "Zur eigenen Merkliste hinzufügen"
  on public.material_bookmarks for insert with check (auth.uid() = user_id);

drop policy if exists "Aus eigener Merkliste entfernen" on public.material_bookmarks;
create policy "Aus eigener Merkliste entfernen"
  on public.material_bookmarks for delete using (auth.uid() = user_id);

-- Policies: Reports
drop policy if exists "Meldungen einreichen" on public.material_reports;
create policy "Meldungen einreichen"
  on public.material_reports for insert with check (true);

-- RPC: Download-Zähler sicher erhöhen
create or replace function public.increment_material_downloads(mat_id uuid)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  new_count integer;
begin
  update public.materials
  set downloads = downloads + 1
  where id = mat_id
  returning downloads into new_count;
  return coalesce(new_count, 0);
end;
$$;

-- RPC: Upvote atomar umschalten
create or replace function public.toggle_material_upvote(mat_id uuid)
returns table(upvoted boolean, new_count integer)
language plpgsql
security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  already_exists boolean;
  updated_count integer;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  select exists(
    select 1 from public.material_upvotes
    where user_id = uid and material_id = mat_id
  ) into already_exists;

  if already_exists then
    delete from public.material_upvotes
    where user_id = uid and material_id = mat_id;
    update public.materials
    set upvotes = greatest(0, upvotes - 1)
    where id = mat_id
    returning upvotes into updated_count;
    return query select false, coalesce(updated_count, 0);
  else
    insert into public.material_upvotes (user_id, material_id)
    values (uid, mat_id)
    on conflict do nothing;
    update public.materials
    set upvotes = upvotes + 1
    where id = mat_id
    returning upvotes into updated_count;
    return query select true, coalesce(updated_count, 0);
  end if;
end;
$$;

-- Automatischer Trigger: legt bei Registrierung direkt ein Profil in public.profiles an
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  display_name text;
  user_initials text;
begin
  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(new.email, '@', 1)
  );
  user_initials := upper(left(display_name, 2));
  insert into public.profiles (id, name, email, initials, bundesland, schulform, klassenstufe)
  values (
    new.id,
    display_name,
    new.email,
    user_initials,
    coalesce(new.raw_user_meta_data ->> 'bundesland', 'Bundesweit'),
    coalesce(new.raw_user_meta_data ->> 'schulform', 'Gymnasium'),
    coalesce(new.raw_user_meta_data ->> 'klassenstufe', '12. Klasse (J1 / Q1)')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage Bucket für Materialien (max. 20 MB)
insert into storage.buckets (id, name, public)
values ('lernmaterialien', 'lernmaterialien', true)
on conflict (id) do nothing;

drop policy if exists "Öffentlicher Lesezugriff auf Lernmaterialien" on storage.objects;
create policy "Öffentlicher Lesezugriff auf Lernmaterialien"
  on storage.objects for select using (bucket_id = 'lernmaterialien');

drop policy if exists "Eingeloggte Nutzer dürfen Dateien hochladen" on storage.objects;
create policy "Eingeloggte Nutzer dürfen Dateien hochladen"
  on storage.objects for insert with check (
    bucket_id = 'lernmaterialien' and auth.role() = 'authenticated'
  );

drop policy if exists "Eigene Dateien im Storage löschen" on storage.objects;
create policy "Eigene Dateien im Storage löschen"
  on storage.objects for delete using (
    bucket_id = 'lernmaterialien' and auth.uid() = owner
  );
