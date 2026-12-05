# REC Hub

A calm home for Religious Education Centre news: class timings, the weekly note from the principals, events, field trips, and forms. Share one link instead of a long group-chat message.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3847](http://127.0.0.1:3847).

On this computer the editor is open without a password. Use **Editor sign in**, then **Continue as local editor**.

## What families see

- **Home** — this week's note, what is coming up, and class times
- **Calendar** — class evenings, events, and trips on one month
- **Announcements** — every weekly note, newest first
- **Class timings** — level, schedule, room, and teachers
- **Events** and **Field trips** — the full details, including what to bring
- **Resources** — forms and links

Items marked **Example** are placeholders so the pages are not blank. The snack volunteers note is a real post. From the editor, choose **Remove all examples** before you share the link, or edit an example and save it to make it the real version.

## Weekly update

1. Sign in at **Editor sign in**.
2. Publish the weekly note. It becomes the proclamation on the home page.
3. Add or edit class levels, events, field trips, and resources from the same page.
4. Families see the change the next time they open the site.

On the published site, editor access uses a secret named `EDITOR_PASSWORD`. Until that secret is set, anyone can read the site and nobody can change it.

## Data

The app stores its own notes. Locally it uses an in-memory database, so edits disappear when the dev server stops. The published app keeps them in its Postgres database.
