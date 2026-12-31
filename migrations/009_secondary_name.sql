-- The third level is called Secondary (Secondary REC). STEP is the program its
-- teachers go through.
update level_pages set name = 'Secondary' where slug = 'secondary';
update classes set name = 'Secondary' where lower(trim(name)) = 'step';
