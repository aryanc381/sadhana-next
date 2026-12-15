# sadhana

Weekly goals → daily tasks → evaluation. Single Next.js app (UI + API), deployable on Vercel.

## Structure

```
app/                 pages (UI)
app/api/v1/**        route handlers (same paths/envelope as the old Express API)
lib/api/             browser API client
lib/server/          server-only: env, db, auth, http helpers, models, services
```

## Env

Copy `.env.example` to `.env`:

| Var | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | signs auth cookie |
| `JWT_EXPIRES_IN` | token lifetime (default `7d`) |
| `COOKIE_NAME` | auth cookie name (default `sadhana_token`) |

## Run

```bash
pnpm install
pnpm dev
```
