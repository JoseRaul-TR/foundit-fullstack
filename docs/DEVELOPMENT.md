# Development guide

[← README](../README.md) · [API reference](API.md)

Everything needed to run, test and deploy FoundIt. The short version is in the [README](../README.md#quick-start).

## Local setup

### Prerequisites

- **Node.js 26.12.1** — the version is in [`.nvmrc`](../.nvmrc) (`nvm use`)
- **pnpm 11** — `corepack enable` picks up the pinned version, or `npm install -g pnpm`
- **Docker**, for the local database
- A **TMDB API Read Access Token** — free, from [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)

### 1. Clone and install

```bash
git clone https://github.com/JoseRaul-TR/foundit-fullstack.git
cd foundit-fullstack
pnpm install          # also generates the Prisma client and Nuxt's types
```

### 2. Configure the environment

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env
```

In the root `.env`, fill in at least:

- `TMDB_API_KEY` — the **Read Access Token** (the long JWT), not the short v3 "API Key"
- `BETTER_AUTH_SECRET` — any random string of 32 characters or more, for example `openssl rand -base64 32`
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` — only for Google sign-in. Both are required for the API to start, so `.env.example` ships placeholders that let it start; replace them with real OAuth credentials (redirect URI `http://localhost:3001/api/v1/auth/callback/google`) to make "Continue with Google" work.

The defaults for everything else match the local Docker database. See [Environment variables](#environment-variables) below for the full list.

### 3. Start the database and run the migrations

```bash
pnpm db:up                                   # PostgreSQL 18 in Docker
pnpm --filter foundit-api db:migrate         # apply the migrations
pnpm --filter foundit-api db:seed            # optional: two test users with sample data
```

The seed only runs against a local database. It prints the password it created; set `SEED_PASSWORD` in `.env` to choose one.

### 4. Run the apps

```bash
pnpm dev
```

- Web: [http://localhost:3000](http://localhost:3000)
- API: [http://localhost:3001/health](http://localhost:3001/health)

---

## Environment variables

### Root `.env` — read by the API and the Prisma CLI

| Variable                                         | Required | Description                                                                    |
| ------------------------------------------------ | :------: | ------------------------------------------------------------------------------ |
| `DATABASE_URL`                                   |   yes    | PostgreSQL connection string. In production it must use `sslmode=verify-full`. |
| `TMDB_API_KEY`                                   |   yes    | TMDB **API Read Access Token**, sent as `Authorization: Bearer`.               |
| `BETTER_AUTH_SECRET`                             |   yes    | At least 32 characters. Signs session cookies.                                 |
| `BETTER_AUTH_URL`                                |    —     | Public URL of the API. Default `http://localhost:3001`.                        |
| `FRONTEND_URL`                                   |   yes    | Origin of the web app, for CORS and trusted origins.                           |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`      |   yes    | Google OAuth credentials. See step 2 above.                                    |
| `PORT`                                           |    —     | API port. Default `3001`.                                                      |
| `NODE_ENV`                                       |    —     | `development`, `production` or `test`. Default `development`.                  |
| `USE_HTTPS`, `HTTPS_KEY_PATH`, `HTTPS_CERT_PATH` |    —     | Local HTTPS only. Leave empty; never set in production.                        |
| `SEED_PASSWORD`                                  |    —     | Password for the seed's two users. Without it, each run generates one.         |

### `apps/web/.env` — public, compiled into the frontend

| Variable                        | Description                                              |
| ------------------------------- | -------------------------------------------------------- |
| `NUXT_PUBLIC_API_BASE`          | API URL in development. Default `http://localhost:3001`. |
| `NUXT_PUBLIC_APP_NAME`          | Name shown in the interface. Default `FoundIt`.          |
| `NUXT_PUBLIC_UMAMI_SCRIPT_URL`  | Usage statistics script. Empty disables statistics.      |
| `NUXT_PUBLIC_UMAMI_WEBSITE_ID`  | Umami website id.                                        |
| `NUXT_PUBLIC_FEEDBACK_FORM_URL` | Feedback form link. Empty hides the feedback button.     |

For the API's tests, copy `apps/api/.env.test.example` to `apps/api/.env.test`.

---

## Scripts

Run from the repository root.

| Command                                | What it does                                    |
| -------------------------------------- | ----------------------------------------------- |
| `pnpm dev`                             | Both apps in development mode                   |
| `pnpm build`                           | Build both apps                                 |
| `pnpm typecheck`                       | Type-check every workspace package              |
| `pnpm lint`                            | ESLint                                          |
| `pnpm format` / `pnpm format:check`    | Prettier                                        |
| `pnpm test`                            | Both test suites (the API's needs the database) |
| `pnpm db:up` / `db:down` / `db:reset`  | Start, stop or wipe the local database          |
| `pnpm --filter foundit-api db:migrate` | `prisma migrate dev`                            |
| `pnpm --filter foundit-api db:seed`    | Two test users with sample data (local only)    |
| `pnpm --filter foundit-api db:studio`  | Prisma Studio                                   |

---

## Testing and CI

```bash
pnpm db:up
pnpm test
```

- **API** — integration tests with Supertest against the real app and a real PostgreSQL database. TMDB is mocked with fixtures; the suite never calls it.
- **Web** — component tests with `@nuxt/test-utils`, plus a test that fails the build if the three locale files do not have the same keys.

On every pull request, GitHub Actions runs `typecheck`, `lint`, `format:check` and `test` against PostgreSQL 18, and CodeQL analyses the code. Dependabot proposes grouped dependency updates every week.

---

## Deployment

Production is one Render web service built from the [`Dockerfile`](../Dockerfile), with the database on Neon.

- The image builds both apps; the container runs `prisma migrate deploy` on start, then the API, which serves the frontend.
- Render's auto-deploy is off. A push to `main` runs CI, and the `deploy` job calls Render's deploy hook after the checks pass and after a manual approval on the `production` environment.
- `GET /health` is Render's health check and does not touch the database, so Neon can suspend when the app is idle.
- Node.js is pinned in three places that move together: `.nvmrc`, the `Dockerfile` base image and `engines` in `package.json`.
