# REC And STEP

A calm home for Religious Education Centre news: class timings, the weekly note from the principals, events, field trips, and forms. Share one link instead of a long group-chat message.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3847](http://127.0.0.1:3847).

The whole site asks for a password before any page. Set `SITE_PASSWORD` in an uncommitted env file. Do not commit it. Five wrong passwords pause guessing for five minutes.

Editor sign in asks for a separate code. Set `EDITOR_PASSWORD` in that same file. Do not commit the code. Five wrong codes pause guessing for five minutes.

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

Until `SITE_PASSWORD` is set, the site stays on the password page. Until `EDITOR_PASSWORD` is set, nobody can change the pages. After five wrong tries, that visitor waits five minutes. Search engines are asked not to index any page.

## Phone app

The Android and iPhone projects are in `mobile/`. They open the Netlify site. Store upload steps are in `mobile/README.md`.

## Netlify

Connect this repository in Netlify. The build command is `npm run build` and the publish directory is `.next`. Netlify detects Next.js on its own.

In the site’s environment variables, set `SITE_PASSWORD` and `EDITOR_PASSWORD`. Do not commit those values. The site stores its data in the project’s Netlify Database, which Netlify connects automatically (`NETLIFY_DB_URL`) and sets up from `netlify/database/migrations` on every deploy. To use another Postgres instead, set `DATABASE_URL`. With no database, saved notes disappear between visits. After you change a variable, start a new deploy so the live site picks it up.

## Data

The app stores its own notes. Locally it uses an in-memory database, so edits disappear when the dev server stops. The published app keeps them in its Postgres database.
