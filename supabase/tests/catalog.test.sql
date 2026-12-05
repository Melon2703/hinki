begin;

create extension if not exists pgtap with schema extensions;
select plan(10);

-- Keep pgTAP assertions in the test runner role.
create temporary table observed_counts (scenario text primary key, total bigint);
grant insert on observed_counts to anon, authenticated;

select throws_ok(
  $$update public.places set publication_status = 'published', approval_at = null
    where slug = 'mock-stone-arch'$$,
  '23514', null, 'A place cannot be published without approval'
);
select throws_ok(
  $$update public.routes set source_credit = ' ' where publication_status = 'published'$$,
  '23514', null, 'A public route requires source attribution'
);
select throws_ok(
  $$insert into public.route_stops (route_id, position, kind)
    values ('20000000-0000-4000-8000-000000000001', 0, 'transfer')$$,
  '23505', null, 'A route cannot reuse a stop position'
);
select throws_ok(
  $$insert into public.route_stops (route_id, position, kind)
    values ('20000000-0000-4000-8000-000000000001', 99, 'place')$$,
  '23514', null, 'A place stop must reference a place'
);
select throws_ok(
  $$insert into public.route_stops (route_id, position, kind, place_id)
    values ('20000000-0000-4000-8000-000000000001', 99, 'place', 'ffffffff-ffff-ffff-ffff-ffffffffffff')$$,
  '23503', null, 'A route cannot reference a nonexistent place'
);

insert into public.routes (id, slug, publication_status, origin_region, author_name, source_credit, approval_at)
values ('30000000-0000-4000-8000-000000000001', 'test-incomplete-route', 'published', 'test', 'Test', 'Test', now());
insert into public.route_texts (route_id, locale, title, description)
values ('30000000-0000-4000-8000-000000000001', 'en', 'Test', 'Test');
insert into public.route_stops (route_id, position, kind)
values ('30000000-0000-4000-8000-000000000001', 0, 'transfer');

set local role authenticated;
insert into observed_counts values
  ('incomplete route', (select count(*) from public.routes where slug = 'test-incomplete-route')),
  ('incomplete translations', (select count(*) from public.route_texts where route_id = '30000000-0000-4000-8000-000000000001')),
  ('incomplete stops', (select count(*) from public.route_stops where route_id = '30000000-0000-4000-8000-000000000001'));
reset role;

select is((select total from observed_counts where scenario = 'incomplete route'), 0::bigint,
  'A route with only auxiliary stops is hidden from authenticated readers');
select is((select total from observed_counts where scenario = 'incomplete translations'), 0::bigint,
  'Translations for an incomplete route are hidden');
select is((select total from observed_counts where scenario = 'incomplete stops'), 0::bigint,
  'Auxiliary stops for an incomplete route are hidden');

insert into public.route_stops (route_id, position, kind, place_id)
select '30000000-0000-4000-8000-000000000001', 1, 'place', id
from public.places where slug = 'mock-stone-arch';

set local role anon;
insert into observed_counts values ('live with fictional stop', (select count(*) from public.routes where slug = 'test-incomplete-route'));
reset role;
select is((select total from observed_counts where scenario = 'live with fictional stop'), 0::bigint,
  'A live route with a fictional place is hidden');

update public.routes set is_mock = true where slug = 'test-incomplete-route';
set local role anon;
insert into observed_counts values ('fictional with fictional stop', (select count(*) from public.routes where slug = 'test-incomplete-route'));
reset role;
select is((select total from observed_counts where scenario = 'fictional with fictional stop'), 1::bigint,
  'A fictional route with a published fictional place is readable');

select * from finish();
rollback;
