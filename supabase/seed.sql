-- Local-only fictional fixtures. Keep this catalog out of production imports.

insert into public.places (id, slug, region_key, author_name, is_mock) values
  ('2e8021b0-9eaa-4a6a-b58a-aa67f41f52c2', 'mock-setup-place', 'mock-valley', 'Synthetic fixture', true);

insert into public.places (id, slug, publication_status, region_key, author_name, source_credit, is_mock) values
  ('10000000-0000-4000-8000-000000000001', 'mock-stone-arch', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000003', 'mock-spring', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000002', 'mock-quiet-plateau', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000004', 'mock-fern-hollow', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000005', 'mock-slate-lookout', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000006', 'mock-willow-pool', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000007', 'mock-copper-ridge', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000008', 'mock-orchard-wall', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000009', 'mock-reed-crossing', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('10000000-0000-4000-8000-000000000010', 'mock-evening-meadow', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true);

insert into public.place_texts (place_id, locale, title, description) values
  ('10000000-0000-4000-8000-000000000001', 'en', 'Stone Arch', 'A small viewpoint on a walking trail. The stone arch frames a view of the valley and the mountain slopes beyond'),
  ('10000000-0000-4000-8000-000000000001', 'ru', 'Каменная арка', 'Небольшая смотровая площадка на пешей тропе. Из-под каменной арки видны долина и горные склоны'),
  ('10000000-0000-4000-8000-000000000003', 'en', 'Spring Bend', 'A narrow stream bends around a bed of smooth stones'),
  ('10000000-0000-4000-8000-000000000003', 'ru', 'Изгиб у родника', 'Ручей огибает россыпь гладких камней'),
  ('10000000-0000-4000-8000-000000000002', 'en', 'Quiet Plateau', 'An open grassy plateau overlooking the ridgeline'),
  ('10000000-0000-4000-8000-000000000002', 'ru', 'Тихое плато', 'Открытое травянистое плато с видом на хребет'),
  ('10000000-0000-4000-8000-000000000004', 'en', 'Fern Hollow', 'A shaded hollow with ferns beside the path'),
  ('10000000-0000-4000-8000-000000000004', 'ru', 'Лощина папоротников', 'Тенистая лощина с папоротниками у тропы'),
  ('10000000-0000-4000-8000-000000000005', 'en', 'Slate Lookout', 'A broad shelf of dark stone above the trees'),
  ('10000000-0000-4000-8000-000000000005', 'ru', 'Сланцевая площадка', 'Широкая полка из тёмного камня над деревьями'),
  ('10000000-0000-4000-8000-000000000006', 'en', 'Willow Pool', 'Still water reflects willows along the bank'),
  ('10000000-0000-4000-8000-000000000006', 'ru', 'Ивовая заводь', 'В тихой воде отражаются прибрежные ивы'),
  ('10000000-0000-4000-8000-000000000007', 'en', 'Copper Ridge', 'A ridge of warm stone opens onto a wide hillside'),
  ('10000000-0000-4000-8000-000000000007', 'ru', 'Медный гребень', 'С гребня рыжеватых скал открывается широкий склон'),
  ('10000000-0000-4000-8000-000000000008', 'en', 'Orchard Wall', 'A low stone wall follows the edge of a grassy orchard'),
  ('10000000-0000-4000-8000-000000000008', 'ru', 'Стена сада', 'Невысокая каменная стена тянется вдоль травянистого сада'),
  ('10000000-0000-4000-8000-000000000009', 'en', 'Reed Crossing', 'A footbridge crosses a quiet inlet edged with reeds'),
  ('10000000-0000-4000-8000-000000000009', 'ru', 'Камышовый переход', 'Пешеходный мост пересекает тихую заводь в камышах'),
  ('10000000-0000-4000-8000-000000000010', 'en', 'Evening Meadow', 'A low meadow with room to pause at the end of the route'),
  ('10000000-0000-4000-8000-000000000010', 'ru', 'Вечерний луг', 'Низкий луг, где можно остановиться в конце маршрута');

insert into public.routes (id, slug, publication_status, origin_region, author_name, source_credit, is_mock) values
  ('20000000-0000-4000-8000-000000000001', 'mock-trail-to-quiet-plateau', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true),
  ('20000000-0000-4000-8000-000000000002', 'mock-willow-to-evening-meadow', 'draft', 'mock-valley', 'Synthetic fixture', 'Local test catalog', true);

insert into public.route_texts (route_id, locale, title, description) values
  ('20000000-0000-4000-8000-000000000001', 'en', 'Trail to Quiet Plateau', 'From Stone Arch to the open plateau'),
  ('20000000-0000-4000-8000-000000000001', 'ru', 'Тропа к Тихому плато', 'От Каменной арки к открытому плато'),
  ('20000000-0000-4000-8000-000000000002', 'en', 'From Willow Pool to Evening Meadow', 'A sequence of waterside and hillside stops'),
  ('20000000-0000-4000-8000-000000000002', 'ru', 'От Ивовой заводи к Вечернему лугу', 'Остановки у воды и на склонах');

insert into public.route_stops (id, route_id, position, kind, place_id, duration_minutes) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 0, 'place', '10000000-0000-4000-8000-000000000001', 25),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 1, 'transfer', null, null),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', 2, 'place', '10000000-0000-4000-8000-000000000003', 10),
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', 3, 'place', '10000000-0000-4000-8000-000000000002', 30),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000001', 4, 'place', '10000000-0000-4000-8000-000000000004', 15),
  ('30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000001', 5, 'place', '10000000-0000-4000-8000-000000000005', 20),
  ('30000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000002', 0, 'place', '10000000-0000-4000-8000-000000000006', 15),
  ('30000000-0000-4000-8000-000000000008', '20000000-0000-4000-8000-000000000002', 1, 'place', '10000000-0000-4000-8000-000000000007', 30),
  ('30000000-0000-4000-8000-000000000009', '20000000-0000-4000-8000-000000000002', 2, 'place', '10000000-0000-4000-8000-000000000008', 10),
  ('30000000-0000-4000-8000-000000000010', '20000000-0000-4000-8000-000000000002', 3, 'place', '10000000-0000-4000-8000-000000000009', 15),
  ('30000000-0000-4000-8000-000000000011', '20000000-0000-4000-8000-000000000002', 4, 'place', '10000000-0000-4000-8000-000000000010', 25);

insert into public.route_stop_texts (stop_id, locale, label) values
  ('30000000-0000-4000-8000-000000000002', 'en', 'Walk toward the spring'),
  ('30000000-0000-4000-8000-000000000002', 'ru', 'Переход к роднику');

update public.places set publication_status = 'published', approval_at = now()
where is_mock and slug <> 'mock-setup-place';

update public.routes set publication_status = 'published', approval_at = now() where is_mock;
