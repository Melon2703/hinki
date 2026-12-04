begin;

create extension if not exists pgtap with schema extensions;
select plan(10);

select has_table('public', 'places', 'Places migration is loaded');
select has_table('public', 'route_stops', 'Route stops migration is loaded');
select is(
  (select publication_status from public.places where id = '2e8021b0-9eaa-4a6a-b58a-aa67f41f52c2'),
  'draft',
  'The setup fixture stays a draft'
);
select ok(not has_table_privilege('authenticated', 'public.places', 'UPDATE'), 'Authenticated users cannot mutate places');
select ok(not has_table_privilege('anon', 'public.route_stops', 'INSERT'), 'Guests cannot add route stops');

create temporary table catalog_observations (key text primary key, value text);
grant insert on catalog_observations to anon;

set local role anon;
insert into catalog_observations values
  ('places', (select count(*)::text from public.places)),
  ('place_texts', (select count(*)::text from public.place_texts)),
  ('routes', (select count(*)::text from public.routes)),
  ('stop_order', (select string_agg(kind, ',' order by position) from public.route_stops where route_id = '20000000-0000-4000-8000-000000000001'));
reset role;

select is((select value from catalog_observations where key = 'places'), '10', 'Guests see published places only');
select is((select value from catalog_observations where key = 'place_texts'), '20', 'Guests see localized published place text');
select is((select value from catalog_observations where key = 'routes'), '2', 'Guests see both complete published routes');
select is((select value from catalog_observations where key = 'stop_order'), 'place,transfer,place,place,place,place', 'The route keeps authored order and auxiliary stops');

update public.places set publication_status = 'withdrawn' where slug = 'mock-stone-arch';
set local role anon;
insert into catalog_observations values ('withdrawn_route_records', (
  (select count(*) from public.routes where id = '20000000-0000-4000-8000-000000000001')
    + (select count(*) from public.route_texts where route_id = '20000000-0000-4000-8000-000000000001')
    + (select count(*) from public.route_stops where route_id = '20000000-0000-4000-8000-000000000001')
    + (select count(*) from public.route_stop_texts)
)::text);
reset role;

select is((select value from catalog_observations where key = 'withdrawn_route_records'), '0', 'A route with a withdrawn stop and its child records are all hidden');

select * from finish();
rollback;
