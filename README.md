# SkillBridge Digital Services

Next.js app with Prisma and Neon Postgres: a public site (services, requests, training sign-up) plus a password-protected dashboard at `/admin`.

## Setup
1. Create a Neon project. From the Connect dialog, copy the **pooled** string (host has `-pooler`) and the **direct** string.
2. `cp .env.example .env.local` and fill in `DATABASE_URL` (pooled, with `&pgbouncer=true`), `DATABASE_URL_UNPOOLED`, `ADMIN_PASSWORD`, `SESSION_SECRET` (`openssl rand -hex 32`).
3. `npm install` (this also runs `prisma generate`).
4. Create the table: `npx prisma db push` for a quick start, or `npx prisma migrate dev --name init` if you want migration history (recommended once you go live).
5. `npm run dev`. Public app: http://localhost:3000, dashboard: http://localhost:3000/admin
6. Deploy: push to GitHub, import into Vercel, add the same environment variables. `postinstall` generates the Prisma client during the build. Run `npx prisma migrate deploy` against production when the schema changes.

Note: the Prisma CLI reads `.env`, not `.env.local`. Either save your values in a file named `.env` as well, or run CLI commands like this: `npx dotenv -e .env.local -- npx prisma db push`.

## Handy commands
- `npm run db:studio` opens Prisma Studio to browse and edit rows
- `npm run db:push` syncs the schema without migration files
- `npm run db:migrate` creates a migration after you edit `prisma/schema.prisma`

## How it works
- Customers submit the form, which saves a row in `requests` and offers a WhatsApp follow-up button.
- `/admin` lists every request. Set each to New, Quoted, In progress or Done, call or reply on WhatsApp in one tap, or delete.
- Login uses a signed, HTTP-only cookie that lasts 7 days.

## Courses
After pulling these changes run `npx prisma db push` once so the `courses` table is created. Then open `/admin/courses` to add courses (title, description, start date, seats), reopen or close registration, and see how many people registered. The Learn tab shows seats left and stops taking sign-ups when a course is full. With no courses added, the app shows a built-in list.

## Lessons for learners
Open `/admin/courses`, choose **Edit lessons** on a course, and build its outline: modules (for example one per week), then lessons inside each. Every lesson has an objective, an explanation with steps, a practice task and a quick check. Set an **access code** on the course and give it to registered learners. They enter it at `/learn` to open the lessons, tick lessons off as they finish (progress is saved on their own device) and can print a lesson as a handout. After pulling these changes run `npx prisma db push` (or the SQL in the chat) so the new tables exist.

## Email alerts (optional)
1. Turn on 2-Step Verification for your Gmail account, then create an App Password at myaccount.google.com/apppasswords.
2. Set `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFY_EMAIL` and `NEXT_PUBLIC_SITE_URL` in `.env` and on Vercel.
3. Each new request now emails you the details and a dashboard link. Without the Gmail values, alerts are skipped and nothing else changes.
4. Never use your normal Gmail password here, and keep the App Password private.

## Protection
Requests are limited to 10 per hour per visitor, and admin login to 8 tries per 15 minutes. The limiter is in memory, so on Vercel it is a speed bump only. Keep `ADMIN_PASSWORD` long.

## Next improvements
- Prices per service, customer "track my request" link, mobile money payments
