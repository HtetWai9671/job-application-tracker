# Meridian

Meridian is a private job-application tracker. You keep the roles you want, the ones you have sent, and the interviews still on the calendar, and you only see your own.

It is a full-stack portfolio project: Next.js App Router, Postgres, Prisma, Auth.js credentials, and Zod. A seeded demo account is included so someone reviewing the project can click through it without creating an account first.

![Meridian home page](docs/screenshots/home.png)

## Demo account

After you seed the database:

| | |
| --- | --- |
| Email | `alex@demo.meridian.app` |
| Password | `DemoPass123!` |

The sign-in page shows the same credentials. The demo user has 14 applications across every status, including interviews that stay in the future relative to the day you seed.

## Features

- Email and password sign-up, sign-in, and sign-out. Passwords are hashed with bcrypt. Each query is scoped to the signed-in user.
- Applications: company, role, link, location, optional salary range, status, date applied, and notes.
- Statuses: Wishlist, Applied, Interviewing, Offer, Rejected.
- Interviews on an application: date and time, type (phone, technical, HR, onsite), notes, and outcome.
- List with search, status filter, sort, and pagination.
- A detail page for each application.
- Dashboard: counts per status, applications over the last 12 weeks, response rate, interview rate, and upcoming interviews.
- Empty, loading, and error states, with field-level validation messages.

![Dashboard](docs/screenshots/dashboard.png)

![Application list](docs/screenshots/applications.png)

![Application detail](docs/screenshots/detail.png)

## Tech stack

- [Next.js 16](https://nextjs.org/) App Router and React 19, TypeScript
- [PostgreSQL](https://www.postgresql.org/) with [Prisma](https://www.prisma.io/)
- [Auth.js](https://authjs.dev/) (NextAuth) credentials provider, JWT sessions
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Zod 4](https://zod.dev/) for validation
- [Vitest](https://vitest.dev/) for unit tests

## Project structure

```
prisma/                schema, migrations, seed
src/app/               routes, layouts, server actions
src/app/actions/       sign-in, applications, interviews
src/components/        UI
src/lib/               database, auth, validation, stats
src/proxy.ts           optimistic redirect when the session cookie is missing
tests/                 validation and stats tests
```

Server actions validate input with Zod, then read and write through Prisma. The proxy only checks that a session cookie exists. The signed session and the `userId` filter are what actually decide which rows load.

## Local setup

Requirements: Node.js 22 (20+ should work), npm, and PostgreSQL.

```bash
git clone https://github.com/HtetWai9671/job-application-tracker.git
cd job-application-tracker
cp .env.example .env
```

Create a database and put its URLs in `.env`. Locally, `DATABASE_URL` and `DIRECT_URL` can be the same string. Generate `AUTH_SECRET` with `openssl rand -base64 32`.

```sql
CREATE USER meridian WITH PASSWORD 'meridian' CREATEDB;
CREATE DATABASE meridian OWNER meridian;
```

`CREATEDB` is only needed so `prisma migrate dev` can make a shadow database. `prisma migrate deploy` does not need it.

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `AUTH_URL` in `.env` should match that address, because Auth.js uses it when it redirects after sign-in.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the app |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Vitest |
| `npm run lint` | ESLint |
| `npm run db:seed` | Load the demo account again (replaces that user's applications) |
| `npm run db:reset` | Drop the database, migrate, and seed |
| `npm run db:deploy` | Apply migrations, for a hosted database |

## Deploying to Vercel and Neon

1. Create a Postgres database on [Neon](https://neon.tech/) (Supabase works too).
2. Copy the **pooled** connection string into `DATABASE_URL` and the **direct** string into `DIRECT_URL`. Neon needs the direct string for migrations. Add `sslmode=require` if it is not already there.
3. Import the Git repository in Vercel. Set:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Pooled Postgres URL |
   | `DIRECT_URL` | Direct Postgres URL |
   | `AUTH_SECRET` | `openssl rand -base64 32` |
   | `AUTH_URL` | `https://your-app.vercel.app` |
   | `AUTH_TRUST_HOST` | `true` |

4. Deploy. `postinstall` runs `prisma generate`, so the client exists before `next build`.
5. Apply migrations to the hosted database from your machine:

   ```bash
   DATABASE_URL="postgresql://..." DIRECT_URL="postgresql://..." npx prisma migrate deploy
   ```

6. Optional, for a recruiter demo on the live URL:

   ```bash
   DATABASE_URL="postgresql://..." DIRECT_URL="postgresql://..." npm run db:seed
   ```

   That writes the demo account into the hosted database. Do not seed a database that holds real users you care about: the seed replaces applications belonging to `alex@demo.meridian.app`.

Vercel preview deployments need `AUTH_URL` set to that preview's origin, or sign-in will redirect to whatever `AUTH_URL` you configured for production.

## Rates, on purpose

Response rate is the share of submitted applications that reached Interviewing, Offer, or Rejected. Wishlist is excluded, because nothing was sent. Applied is still waiting, so it is not a response.

Interview rate is the share of submitted applications with at least one interview logged. A rejection email with no interview counts as a response, not an interview.

The chart counts applications by the date applied, in Monday-start UTC weeks, for the last 12 weeks. Wishlist rows with no date are left out.

## What I learned

Scoping data to a user is a query problem, not a routing problem. A sign-in wall is not enough if one id in the URL can load another account's row, so every read and write filters on `userId`.

Auth.js credentials need a JWT session. The proxy runs before the page and only looks for the cookie, which keeps Prisma and bcrypt out of that path. The page still verifies the token. A forged cookie gets redirected to sign-in once the session fails.

Cache Components change where a session can be read. `cookies()` and the session cannot sit in the static shell, so the nav and the dashboard stream inside `<Suspense>` while the rest of the page can prerender.

Dates were the easy bug to get wrong. A date-only value stored at UTC midnight shifts a day for anyone east or west of UTC, so applied dates are stored at 12:00 UTC. Interview times are real instants: the browser converts the local value to ISO before it is saved, and the page formats it back in the viewer's zone.

Validation belongs on the server even when the form already checks things in the browser. Zod schemas are the same ones the unit tests call, which is how the salary range, the `javascript:` link, and the response-rate definition stay fixed when the UI changes.

React 19 clears uncontrolled inputs after a server action resolves, including when the action returns a validation error. The forms keep their values in state so a failed sign-in does not wipe the email you just typed.
