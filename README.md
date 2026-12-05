# REC And STEP HUB

A calm home for Religious Education Centre news: class timings, the weekly note from the principals, events, field trips, and forms. Share one link instead of a long group-chat message.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3847](http://127.0.0.1:3847).

Editor sign in asks for a code. Five wrong codes pause guessing for five minutes. Set `EDITOR_PASSWORD` for that code in an uncommitted env file. Do not commit the code.

## What families see

- **Home** — this week's note, what is coming up, and class times
- **Calendar** — class evenings, events, and trips on one month
- **Announcements** — every weekly note, newest first
- **Class timings** — level, schedule, room, and teachers
- **Events** and **Field trips** — the full details, including what to bring
- **Resources** — forms and links

Items marked **Example** are placeholders so the pages are not blank. The snack volunteers note is a real post. From the editor, choose **Remove all examples** before you share the link, or edit an example and save it to make it the real version.

## Weekly update

1. Open **Editor sign in** and enter the editor code.
2. Publish the weekly note. It becomes the proclamation on the home page.
3. Add or edit class levels, events, field trips, and resources from the same page.
4. Families see the change the next time they open the site.

Until `EDITOR_PASSWORD` is set, anyone can read the site and nobody can change it. After five wrong codes, that visitor has to wait five minutes.

## Data

The app stores its own notes. Locally it uses an in-memory database, so edits disappear when the dev server stops. The published app keeps them in its Postgres database.
