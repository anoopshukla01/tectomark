# Tecto Mark client portal

Clients see how far their project is, what comes next and when they will hear from us. The team runs everything from `/admin`. Next.js, Supabase and Tailwind, in the look of tectomark.online. It runs as its own service, so the main website is not affected.

## Run it on your computer

You need Node 22 and Docker Desktop, with Docker open.

```bash
npm install
npm run local
```

This starts a database on your computer, writes `.env.local`, loads made-up sample data and opens the portal at http://localhost:3000. Run it again any time; your data stays. `npx supabase stop` stops the database.

Sample logins, all with password `tectomark-demo`: `admin@demo.test` (team), `mariner@demo.test`, `kafe@demo.test`, `gym@demo.test` (clients).
Emails are caught at http://127.0.0.1:54324 and never reach real inboxes.

`npm run test:db` signs in as real users and tries to break the access rules.

## Go live

1. **Supabase**: create a project (Mumbai is closest), then `npx supabase link` and `npx supabase db push`.
2. In Supabase, **Authentication > Sign In / Providers**: turn off "Allow new users to sign up". Under Email, set the link expiry to 86400 seconds (24 hours), because invitations say so.
3. **Render**: New > Blueprint, pick this repository and branch, and set **Blueprint Path** to `portal/render.yaml`. It asks for the Supabase secret key. On any other host: a Node web service with root directory `portal`, build command `npm ci --include=dev && npm run build`, start command `npm start`. Add the variables from `.env.example`.
   Render's **free** plan blocks the ports Gmail sending needs (465 and 587). Use a paid instance, another host, or `RESEND_API_KEY`.
4. Point `portal.tectomark.online` at it and set `SITE_URL` to match. On Render, links use the `onrender.com` address until you do.
5. **First login**: with the live values in `.env.local`, run `npm run create-admin -- you@example.com "Your Name"`. It prints a password once.

Do not run `npm run seed` on the live project. It refuses unless forced.

## Automatic messages

| When | Default | 
| --- | --- |
| An update is published | Email and WhatsApp |
| The client sees that update for the first time | WhatsApp |

Change the wording and switches in **Admin > Settings**. Clients can turn off either channel for themselves. The database queues each message once per person and update, so nobody gets it twice. Every message and its result is listed under the update and in Settings.

**WhatsApp** only lets a business message someone first with a template Meta has approved. In WhatsApp Manager create two *Utility* templates, each with four variables: `{{1}}` name, `{{2}}` project, `{{3}}` update title, `{{4}}` link. For example:

- `project_update`: Hi {{1}}, there is a new update on {{2}}: {{3}}. See it here: {{4}} Thank you.
- `update_seen`: Hi {{1}}, thanks for checking {{2}} ({{3}}). Want anything changed? Leave feedback here: {{4}} Thank you.

Then add the `WHATSAPP_` variables. Template wording is changed at Meta, not in Settings.

## How things work

- **Progress** is calculated in the database: milestones count equally, finished ones in full, open ones by the share of tasks done. Nobody can type a number in.
- **Next update** is the nearest scheduled update. If there is none, the next dated milestone shows, labelled as a milestone. An update can follow a milestone, and then moves with its date.
- **Activity and notifications** come from database triggers on real changes.
- **Access** is enforced by row level security (`supabase/migrations`), not by the pages. Files are in a private bucket and open through links that last one hour.
- **Review reminders** run daily at 9:00 India time inside the database (`pg_cron`).

`app/actions.ts` holds every write. `lib/data.ts` holds the reads. `components/workspace.tsx` is the project page both sides share.
