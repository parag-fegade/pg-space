-- =========================================================================
-- Space PG: database schema for Supabase
-- Run once in Supabase: Dashboard › SQL Editor › New query › paste › Run.
-- Safe to re-run: uses IF NOT EXISTS / OR REPLACE / DROP POLICY IF EXISTS.
-- =========================================================================

-- ---------- Admins ----------
-- Only users listed here can manage listings and read enquiries.
-- Add one after creating the user in Authentication › Users:
--   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- (no policies: nobody can read/write this table through the API)

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- updated_at helper ----------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------- Properties (buildings / PG locations) ----------
create table if not exists public.properties (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 120),
  area         text not null check (char_length(area) between 2 and 120),      -- e.g. "Waghbil, Thane West"
  address      text not null check (char_length(address) between 5 and 300),
  map_url      text check (map_url is null or map_url ~ '^https://'),          -- Google Maps embed URL
  description  text check (description is null or char_length(description) <= 3000),
  amenities    text[] not null default '{}',                                    -- shared amenities (gym, pool...)
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists properties_touch on public.properties;
create trigger properties_touch before update on public.properties
  for each row execute function public.touch_updated_at();

-- ---------- Rooms (the listings) ----------
create table if not exists public.rooms (
  id             uuid primary key default gen_random_uuid(),
  property_id    uuid not null references public.properties (id) on delete cascade,
  title          text not null check (char_length(title) between 2 and 120),    -- e.g. "Double sharing, 2nd floor"
  sharing        smallint not null check (sharing between 1 and 6),            -- beds per room
  gender         text not null default 'any' check (gender in ('boys', 'girls', 'any')),
  rent           integer check (rent is null or rent >= 0),                     -- per bed per month, ₹
  deposit        integer check (deposit is null or deposit >= 0),
  total_beds     smallint not null default 1 check (total_beds between 1 and 50),
  available_beds smallint not null default 0,
  ac             boolean not null default false,
  amenities      text[] not null default '{}',                                  -- in-room amenities
  description    text check (description is null or char_length(description) <= 3000),
  photos         text[] not null default '{}',                                  -- storage paths in bucket room-photos; first = cover
  is_published   boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint available_beds_range check (available_beds between 0 and total_beds)
);
create index if not exists rooms_property_idx on public.rooms (property_id);
create index if not exists rooms_published_idx on public.rooms (is_published);

drop trigger if exists rooms_touch on public.rooms;
create trigger rooms_touch before update on public.rooms
  for each row execute function public.touch_updated_at();

-- ---------- Enquiries (from the website form) ----------
create table if not exists public.enquiries (
  id         uuid primary key default gen_random_uuid(),
  room_id    uuid references public.rooms (id) on delete set null,
  room_label text check (room_label is null or char_length(room_label) <= 200),
  name       text not null check (char_length(name) between 2 and 80),
  phone      text not null check (phone ~ '^[0-9+() -]{8,20}$'),
  email      text check (email is null or (char_length(email) <= 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  gender     text check (gender is null or gender in ('Boy', 'Girl')),
  sharing    text check (sharing is null or char_length(sharing) <= 40),
  move_in    date,
  occupation text check (occupation is null or occupation in ('Student', 'Working')),
  message    text check (message is null or char_length(message) <= 1000),
  status     text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

-- =========================================================================
-- Row Level Security: who can do what through the website's public API key
-- =========================================================================
alter table public.properties enable row level security;
alter table public.rooms      enable row level security;
alter table public.enquiries  enable row level security;

-- Properties: everyone sees published ones; admins see and manage all.
drop policy if exists "properties: public read" on public.properties;
create policy "properties: public read" on public.properties
  for select to anon, authenticated
  using (is_published or public.is_admin());

drop policy if exists "properties: admin write" on public.properties;
create policy "properties: admin write" on public.properties
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Rooms: everyone sees published rooms in published properties; admins manage all.
drop policy if exists "rooms: public read" on public.rooms;
create policy "rooms: public read" on public.rooms
  for select to anon, authenticated
  using (
    public.is_admin()
    or (is_published and exists (
      select 1 from public.properties p where p.id = property_id and p.is_published
    ))
  );

drop policy if exists "rooms: admin write" on public.rooms;
create policy "rooms: admin write" on public.rooms
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Enquiries: anyone can submit (status must be 'new'); only admins can read/update/delete.
drop policy if exists "enquiries: public insert" on public.enquiries;
create policy "enquiries: public insert" on public.enquiries
  for insert to anon, authenticated
  with check (status = 'new');

drop policy if exists "enquiries: admin read" on public.enquiries;
create policy "enquiries: admin read" on public.enquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "enquiries: admin update" on public.enquiries;
create policy "enquiries: admin update" on public.enquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "enquiries: admin delete" on public.enquiries;
create policy "enquiries: admin delete" on public.enquiries
  for delete to authenticated using (public.is_admin());

-- Table privileges for the API roles (RLS above still decides which rows)
grant usage on schema public to anon, authenticated;
grant select on public.properties, public.rooms to anon, authenticated;
grant insert, update, delete on public.properties, public.rooms to authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- =========================================================================
-- Photo storage: public bucket "room-photos"; only admins can upload/delete
-- =========================================================================
insert into storage.buckets (id, name, public)
values ('room-photos', 'room-photos', true)
on conflict (id) do nothing;

-- (Public bucket: visitors view photos by URL without needing a policy.
--  Admin SELECT is needed by the storage API when removing files.)
drop policy if exists "room-photos: admin select" on storage.objects;
create policy "room-photos: admin select" on storage.objects
  for select to authenticated
  using (bucket_id = 'room-photos' and public.is_admin());

drop policy if exists "room-photos: admin insert" on storage.objects;
create policy "room-photos: admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'room-photos' and public.is_admin());

drop policy if exists "room-photos: admin update" on storage.objects;
create policy "room-photos: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'room-photos' and public.is_admin());

drop policy if exists "room-photos: admin delete" on storage.objects;
create policy "room-photos: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'room-photos' and public.is_admin());
