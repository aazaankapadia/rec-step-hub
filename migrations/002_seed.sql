insert into site_settings (
  id, class_day, class_time, time_of_day, location, doors_note, term_label, term_active, quote, quote_attribution
) values (
  1,
  'Saturday',
  '6:30 p.m.',
  'evenings',
  'In classes out in the main lobby',
  'Doors open ten minutes before class so teachers can take attendance before the opening assembly.',
  'Term in session',
  true,
  'The goal is simple: one link that always tells you what is happening, what to bring, and when to be there.',
  'REC Principals'
) on conflict (id) do nothing;

insert into resources (id, title, description, category, url, is_example, sort_order) values (
  'snack-volunteers',
  'Snack volunteers',
  'We are looking for parent volunteers to serve snack for the REC kids in Jamatkhana.',
  'Forms',
  '',
  false,
  0
) on conflict (id) do nothing;

insert into announcements (id, title, body, author, published_on, is_example) values (
  'example-welcome',
  'This week at REC',
  $body$Ya Ali Madad.

Class meets Saturday evening at 6:30 p.m. Please arrive by 6:20 p.m. so teachers can take attendance before the opening assembly. Families gather in the main lobby, then walk to class together.

We are still looking for parents to help with snacks. That note is under Resources.

This update is an example, so you can see how a weekly note looks. Replace it from the editor before you share the link.$body$,
  'REC Principals',
  '2026-12-05',
  true
) on conflict (id) do nothing;

insert into classes (id, name, schedule, room, teachers, notes, sort_order, is_example) values
  ('example-pre-primary', 'Pre-Primary', 'Saturday, 6:30–7:30 p.m.', 'To be confirmed', 'To be confirmed', '', 1, true),
  ('example-primary', 'Primary', 'Saturday, 6:30–8:00 p.m.', 'To be confirmed', 'To be confirmed', '', 2, true),
  ('example-junior', 'Junior', 'Saturday, 6:30–8:00 p.m.', 'To be confirmed', 'To be confirmed', '', 3, true),
  ('example-senior', 'Senior', 'Saturday, 6:30–8:15 p.m.', 'To be confirmed', 'To be confirmed', '', 4, true)
on conflict (id) do nothing;

insert into calendar_items (
  id, kind, title, summary, details, location, starts_on, start_time, end_time, bring, permission_note, form_url, is_example
) values
  (
    'example-family-evening',
    'event',
    'Family evening',
    'An evening for families after class. Students share a short presentation, then everyone stays for tea.',
    'Please stay with your children after class. The program begins in the main hall once classes are dismissed.',
    'Main hall',
    '2026-12-12',
    '6:30 p.m.',
    '8:15 p.m.',
    'Nothing to bring. Snacks are provided.',
    '',
    '',
    true
  ),
  (
    'example-closing-assembly',
    'event',
    'Closing assembly',
    'The last class evening before the winter break. Students are dismissed from the main hall.',
    'Pickup is at the main hall door. Pre-Primary students are signed out by name.',
    'Main hall',
    '2026-12-19',
    '6:30 p.m.',
    '7:45 p.m.',
    '',
    '',
    '',
    true
  ),
  (
    'example-library-visit',
    'trip',
    'Neighbourhood library visit',
    'Senior and Junior classes visit the local library. Younger levels stay for regular class.',
    'We leave together after attendance and return to the main lobby for pickup.',
    'Local library',
    '2027-01-16',
    '6:30 p.m.',
    '8:15 p.m.',
    'A water bottle, a library card if you have one, and a signed permission form.',
    'A parent or guardian must sign the paper form. Digital signatures are not accepted for off-site trips.',
    '',
    true
  )
on conflict (id) do nothing;
