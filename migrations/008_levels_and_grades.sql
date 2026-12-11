-- The levels are Pre-Primary (Kindergarten), Primary (Grades 1–6) and
-- STEP (Grades 7–12). Only starter example rows change, so anything the
-- principals already edited in the Editor is left alone.
update classes
set name = 'STEP',
    schedule = E'Grade 7: Saturday 3:30–6:00 pm\nGrade 8: Saturday 12:30–3:00 pm\nGrades 9–10: Saturday 9:30 am–12:00 pm\nGrades 11–12: Friday 7:30–9:45 pm',
    room = 'To be confirmed',
    teachers = 'Mr. Ali',
    sort_order = 3,
    is_example = false
where id = 'example-junior' and is_example;

delete from classes where id = 'example-senior' and is_example;

update calendar_items
set summary = 'STEP classes visit the local library. Pre-Primary and Primary stay for regular class.'
where id = 'example-library-visit' and is_example;
