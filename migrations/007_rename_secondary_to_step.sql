-- The third level is called STEP, not Secondary.
update level_pages set name = 'STEP' where slug = 'secondary';
update classes set name = 'STEP' where lower(trim(name)) = 'secondary';
