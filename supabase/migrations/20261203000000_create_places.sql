create table public.places (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'withdrawn')),
  region_key text not null check (region_key <> ''),
  author_name text not null check (author_name <> ''),
  approval_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.places enable row level security;
revoke all on table public.places from anon, authenticated;
