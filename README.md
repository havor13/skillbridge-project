# SkillBridge Digital Services

Next.js app with Prisma and Neon Postgres: a public site (services, requests, training sign-up) plus a password-protected dashboard at `/admin`.

## Setup
1. Create a Neon project. From the Connect dialog, copy the **pooled** string (host has `-pooler`) and the **direct** string.
2. `cp .env.example .env.local` and fill in `DATABASE_URL` (pooled, with `&pgbouncer=true`), `DIRECT_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET` (`openssl rand -hex 32`).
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

## Next improvements
- New-request alerts by email (Resend) or WhatsApp Business API
- Rate limiting on `/api/requests` and `/api/admin/login`
- Prices per service, customer "track my request" link, mobile money payments
