# sadhana

Weekly goals → daily tasks → evaluation. Single Next.js app (UI + API), deployable on Vercel.

## Structure

```
app/                 pages (UI)
app/api/v1/**        route handlers (same paths/envelope as the old Express API)
lib/api/             browser API client
lib/server/          server-only: env, db (Prisma), auth, http helpers, services
prisma/              schema + migrations (Postgres on Neon)
```

## Env

Copy `.env.example` to `.env`:

| Var | Purpose |
|---|---|
| `DATABASE_URL` | Neon pooled URL (runtime) |
| `DIRECT_URL` | Neon direct URL, host without `-pooler` (migrations) |
| `JWT_SECRET` | signs auth cookie |
| `JWT_EXPIRES_IN` | token lifetime (default `7d`) |
| `COOKIE_NAME` | auth cookie name (default `sadhana_token`) |

## Run

```bash
pnpm install
pnpm db:migrate   # apply migrations
pnpm dev
```
