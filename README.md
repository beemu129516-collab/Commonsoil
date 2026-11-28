# Common Soil

A neighbourhood produce exchange: share surplus from the garden, find a nearby harvest, and claim a portion before it goes to waste. Built for LAB #13 to demonstrate production builds, environment configuration, and full-stack deployment.

## Run locally

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Without `DATABASE_URL`, the app uses seeded demo listings; new posts and claims are temporary to the current browser session. To enable persistent local data, copy `.env.example` to `.env.local`, set `DATABASE_URL` to a PostgreSQL connection string, then restart the dev server. The API creates its table and initial sample rows on first request.

## Build optimization

- `next/image` serves responsive, optimized images; the hero is preloaded and listing images are lazy-loaded.
- The homepage is statically prerendered; API routes execute on demand.
- Search filtering uses `useDeferredValue` to keep typing responsive as the board grows.
- The share form is dynamically imported only when opened.
- PostgreSQL is imported only by server-side route handlers, not shipped in the browser bundle.
- Run `npm run build` to generate the optimized production build.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | For persistence | PostgreSQL connection string. Keep it server-only; never prefix it with `NEXT_PUBLIC_`. |
| `DB_POOL_MAX` | No | Maximum connections per app instance (defaults to 5; use 3 for serverless deployments). |
| `AUTH_SECRET` | Yes in production | Long random signing secret for signed, HTTP-only session cookies. Generate with `openssl rand -base64 32`. |

## Deploy on Vercel

1. Push this project to a Git repository and import it in Vercel. The Next.js framework, build command, and output are detected automatically.
2. Create a PostgreSQL database (for example, Neon) and copy its connection string.
3. In **Project Settings → Environment Variables**, add `DATABASE_URL` and `DB_POOL_MAX=3` for Production (and Preview if desired). Use the database provider's SSL connection string.
4. Deploy or redeploy. The first request initializes the listing table and sample listings.

## Deploy on Render

Use the included `render.yaml` Blueprint to create the Node web service. Add a PostgreSQL database in Render, then set the web service's `DATABASE_URL` to that database's **internal** connection string. Deploy; Render runs `npm ci && npm run build` and starts Next.js with `npm start`.

The listing API is at `GET /api/listings`, `POST /api/listings`, and `POST /api/listings/:id/claim`. The auth API is at `POST /api/auth/signup`, `POST /api/auth/signin`, `POST /api/auth/signout`, and `GET /api/auth/session`. Sharing and claiming require authentication. `GET /api/listings` is also the health check.
