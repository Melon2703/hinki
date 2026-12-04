alter table public.places
  add column source_credit text,
  add column is_mock boolean not null default false,
  add constraint places_publication_approval check (
    publication_status <> 'published' or
    (approval_at is not null and nullif(btrim(source_credit), '') is not null)
  );

create table public.place_texts (
  place_id uuid not null references public.places(id) on delete cascade,
  locale text not null check (locale in ('en', 'ru')),
  title text not null check (btrim(title) <> ''),
  description text not null check (btrim(description) <> ''),
  primary key (place_id, locale)
);

create table public.routes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'withdrawn')),
  origin_region text not null check (btrim(origin_region) <> ''),
  author_name text not null check (btrim(author_name) <> ''),
  source_credit text,
  approval_at timestamptz,
  is_mock boolean not null default false,
  revision integer not null default 1 check (revision > 0),
  duration_minutes integer check (duration_minutes > 0),
  updated_at timestamptz not null default now(),
  constraint routes_publication_approval check (
    publication_status <> 'published' or
    (approval_at is not null and nullif(btrim(source_credit), '') is not null)
  )
);

create table public.route_texts (
  route_id uuid not null references public.routes(id) on delete cascade,
  locale text not null check (locale in ('en', 'ru')),
  title text not null check (btrim(title) <> ''),
  description text not null check (btrim(description) <> ''),
  primary key (route_id, locale)
);

create table public.route_stops (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id) on delete cascade,
  position integer not null check (position >= 0),
  kind text not null check (kind in ('place', 'activity', 'transfer')),
  place_id uuid references public.places(id),
  duration_minutes integer check (duration_minutes > 0),
  unique (route_id, position),
  check ((kind = 'place') = (place_id is not null))
);

create table public.route_stop_texts (
  stop_id uuid not null references public.route_stops(id) on delete cascade,
  locale text not null check (locale in ('en', 'ru')),
  label text not null check (btrim(label) <> ''),
  notes text,
  primary key (stop_id, locale)
);

create index route_stops_place_idx on public.route_stops(place_id) where place_id is not null;

-- The predicate reads the complete route, including places hidden from its caller.
-- Keeping it outside the exposed schema avoids a public RPC and recursive RLS.
create schema if not exists catalog_private;
revoke all on schema catalog_private from public, anon, authenticated;

create function catalog_private.route_is_readable(target_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.routes r
    where r.id = target_id and r.publication_status = 'published'
      and exists (
        select 1 from public.route_stops s where s.route_id = r.id and s.kind = 'place'
      )
      and not exists (
        select 1
        from public.route_stops s
        join public.places p on p.id = s.place_id
        where s.route_id = r.id
          and (p.publication_status <> 'published' or (p.is_mock and not r.is_mock))
      )
  );
$$;
revoke all on function catalog_private.route_is_readable(uuid) from public;
grant execute on function catalog_private.route_is_readable(uuid) to anon, authenticated;

alter table public.place_texts enable row level security;
alter table public.routes enable row level security;
alter table public.route_texts enable row level security;
alter table public.route_stops enable row level security;
alter table public.route_stop_texts enable row level security;

revoke all on public.places, public.place_texts, public.routes,
  public.route_texts, public.route_stops, public.route_stop_texts from anon, authenticated;
grant select on public.places, public.place_texts, public.routes,
  public.route_texts, public.route_stops, public.route_stop_texts to anon, authenticated;

create policy places_read on public.places
  for select to anon, authenticated using (publication_status = 'published');
create policy place_texts_read on public.place_texts
  for select to anon, authenticated using (
    exists (select 1 from public.places p where p.id = place_id)
  );
create policy routes_read on public.routes
  for select to anon, authenticated using (catalog_private.route_is_readable(id));
create policy route_texts_read on public.route_texts
  for select to anon, authenticated using (
    exists (select 1 from public.routes r where r.id = route_id)
  );
create policy route_stops_read on public.route_stops
  for select to anon, authenticated using (
    exists (select 1 from public.routes r where r.id = route_id)
  );
create policy route_stop_texts_read on public.route_stop_texts
  for select to anon, authenticated using (
    exists (select 1 from public.route_stops s where s.id = stop_id)
  );
