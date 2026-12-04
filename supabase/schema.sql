-- LernHub DE – Vollständiges, idempotentes Supabase PostgreSQL Schema (inkl. Admin-Rolle & Löschrechten)
-- Diesen gesamten Block im Supabase SQL Editor einfügen und auf "Run" klicken.

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  email text not null,
  initials text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  bundesland text not null default 'Bundesweit',
  schulform text not null default 'Gymnasium',
  klassenstufe text not null default '12. Klasse (J1 / Q1)',
  bio text,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists role text not null default 'student';

create unique index if not exists profiles_unique_email_lower
  on public.profiles (lower(email));

create unique index if not exists profiles_unique_name_lower
  on public.profiles (lower(trim(name)));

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
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.material_reports add column if not exists status text not null default 'open';

-- Hilfsfunktion: prüft ob aktueller Nutzer Admin ist
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Schutz vor Selbst-Hochstufung auf Admin im Browser
create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Rolle darf nur durch einen Administrator oder im SQL-Editor geändert werden.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists check_profile_role_change on public.profiles;
create trigger check_profile_role_change
  before update on public.profiles
  for each row execute procedure public.prevent_profile_role_change();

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
  on public.profiles for insert with check (auth.uid() = id and role = 'student');

drop policy if exists "Eigenes Profil bearbeiten" on public.profiles;
create policy "Eigenes Profil bearbeiten"
  on public.profiles for update using (auth.uid() = id or public.is_admin());

-- Policies: Materials (eigene Materialien oder Admin dürfen löschen)
drop policy if exists "Öffentliches Lesen von Lernzetteln" on public.materials;
create policy "Öffentliches Lesen von Lernzetteln"
  on public.materials for select using (true);

drop policy if exists "Eingeloggte Nutzer können Lernzettel hochladen" on public.materials;
create policy "Eingeloggte Nutzer können Lernzettel hochladen"
  on public.materials for insert with check (auth.uid() = author_id);

drop policy if exists "Autoren können eigene Lernzettel aktualisieren" on public.materials;
create policy "Autoren können eigene Lernzettel aktualisieren"
  on public.materials for update using (auth.uid() = author_id or public.is_admin());

drop policy if exists "Autoren können eigene Lernzettel löschen" on public.materials;
create policy "Autoren können eigene Lernzettel löschen"
  on public.materials for delete using (auth.uid() = author_id or public.is_admin());

-- Policies: Comments (eigene Kommentare oder Admin dürfen löschen)
drop policy if exists "Öffentliches Lesen von Kommentaren" on public.material_comments;
create policy "Öffentliches Lesen von Kommentaren"
  on public.material_comments for select using (true);

drop policy if exists "Eingeloggte Nutzer können kommentieren" on public.material_comments;
create policy "Eingeloggte Nutzer können kommentieren"
  on public.material_comments for insert with check (auth.uid() = author_id);

drop policy if exists "Autoren oder Admins können Kommentare löschen" on public.material_comments;
create policy "Autoren oder Admins können Kommentare löschen"
  on public.material_comments for delete using (auth.uid() = author_id or public.is_admin());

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

-- Policies: Reports (nur Admins dürfen Meldungen einsehen & verwalten)
drop policy if exists "Meldungen einreichen" on public.material_reports;
create policy "Meldungen einreichen"
  on public.material_reports for insert with check (true);

drop policy if exists "Admins können Meldungen lesen" on public.material_reports;
create policy "Admins können Meldungen lesen"
  on public.material_reports for select using (public.is_admin());

drop policy if exists "Admins können Meldungen aktualisieren" on public.material_reports;
create policy "Admins können Meldungen aktualisieren"
  on public.material_reports for update using (public.is_admin());

drop policy if exists "Admins können Meldungen löschen" on public.material_reports;
create policy "Admins können Meldungen löschen"
  on public.material_reports for delete using (public.is_admin());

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
  insert into public.profiles (id, name, email, initials, role, bundesland, schulform, klassenstufe)
  values (
    new.id,
    display_name,
    new.email,
    user_initials,
    'student',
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
    bucket_id = 'lernmaterialien' and (auth.uid() = owner or public.is_admin())
  );

-- Hilfsfunktion: prüft vor Registrierung ob E-Mail oder Benutzername schon vergeben sind
create or replace function public.check_signup_availability(check_email text, check_name text)
returns table(email_taken boolean, name_taken boolean)
language sql
stable
security definer set search_path = public, auth
as $$
  select
    (
      exists (select 1 from auth.users u where lower(u.email) = lower(trim(check_email)))
      or exists (select 1 from public.profiles p where lower(p.email) = lower(trim(check_email)))
    ) as email_taken,
    exists (
      select 1 from public.profiles p where lower(trim(p.name)) = lower(trim(check_name))
    ) as name_taken;
$$;

grant execute on function public.check_signup_availability(text, text) to anon, authenticated;

-- Hilfsfunktion: prüft beim Profil-Umbenennen ob der Benutzername frei ist
create or replace function public.check_username_available(check_name text, exclude_user_id uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select not exists (
    select 1 from public.profiles p
    where lower(trim(p.name)) = lower(trim(check_name))
      and p.id <> exclude_user_id
  );
$$;

grant execute on function public.check_username_available(text, uuid) to authenticated;

-- ADMIN EINRICHTEN:
-- Nachdem du dich auf der Website registriert hast, führe einmalig diese Zeile
-- mit deiner eigenen E-Mail-Adresse im SQL Editor aus:
-- update public.profiles set role = 'admin' where email = 'deine-email@beispiel.de';
