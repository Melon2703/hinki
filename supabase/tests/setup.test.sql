begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

select has_table('public', 'places', 'Places migration is loaded');
select is(
  (select publication_status from public.places where id = '2e8021b0-9eaa-4a6a-b58a-aa67f41f52c2'),
  'draft',
  'The synthetic seed stays a draft'
);
select ok(not has_table_privilege('anon', 'public.places', 'SELECT'), 'Anonymous access is closed');
select ok(not has_table_privilege('authenticated', 'public.places', 'UPDATE'), 'Authenticated users cannot mutate the catalog');

select * from finish();
rollback;
