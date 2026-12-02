# FoundIt

**Find out where to watch any film or series — in every country you have a streaming subscription.**

FoundIt is a full-stack web application that shows where films and series are available to stream, rent or buy, across services and countries. Signed-in users set the countries and services they subscribe to, and the app highlights what they can watch right now, keeps a watchlist and a per-season viewing history, and tells them when a series they follow gets a new season.

It is the degree project (_examensarbete_) of the Front-End Developer programme at Yrkeshögskolan i Borås, built between June and December 2026 by [José Raúl Tenza Ramírez](https://github.com/JoseRaul-TR).

**Live:** [foundit-fullstack.onrender.com](https://foundit-fullstack.onrender.com)
<sub>Free hosting: the first request after a quiet period can take up to a minute while the instance wakes up.</sub>

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node-26.12.1-339933?logo=node.js&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white)
![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt.js&logoColor=white)

---

## Contents

- [Why FoundIt](#why-foundit)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Quick start](#quick-start)
- [Documentation](#documentation)
- [Future work](#future-work)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## Why FoundIt

Streaming catalogues differ from country to country. Someone who subscribes to a service in country A and lives in country B — or travels across the EU, where portability rules let them use their home subscriptions — has no simple way to see what is available to them, where, and on which of the services they already pay for.

FoundIt answers that question for one title at a time and for a whole watchlist at once. It started as a React Native app and was rebuilt as a full-stack web application with a new stack (Nuxt 4 and Vue 3, an Express API, PostgreSQL and its own authentication).

---

## Screenshots

<!-- PLACEHOLDERS — see docs/screenshots/README.md for all eight and how to capture them. -->

|                                                         |                                                                          |                                                 |
| :-----------------------------------------------------: | :----------------------------------------------------------------------: | :---------------------------------------------: |
|    ![Search results](docs/screenshots/02-search.png)    | ![Detail view with providers](docs/screenshots/03-detail-providers.png)  | ![Watchlist](docs/screenshots/05-watchlist.png) |
| **Search** — films, series and the people who make them | **Detail** — where to watch, per country, with your services highlighted |  **Watchlist** — saved titles on your services  |

More in [`docs/screenshots/`](docs/screenshots/README.md).

---

## Features

**Without an account**

- Search films, series and the people who make them — actors, directors and crew — in English, Swedish or Spanish.
- A detail view for each title: synopsis, TMDB's rating, trailer, cast and crew, age rating, seasons, recommendations, and where it can be streamed, rented or bought in every country TMDB covers.

**With an account** (email and password, or Google)

- Choose the countries and streaming services you subscribe to.
- **Highlights** on every detail view: which of your own services carry the title, per country.
- **Discover**: films and series filtered by your services, your countries, genre, year, rating, age certification and if are or not already watched.
- **Watchlist**, with filters and sorting, kept in sync with every card and the detail view.
- **Viewing history** per film and per season, and a **new-season notice** when a series you have watched gets another one.
- **Rate** any film or series in its detail view, with five stars in half-star steps (1–10). Your rating is shown beside TMDB's and never combined with it.
- Delete your account and everything in it from the profile page.

**Throughout**

- Three languages (English, Swedish, Spanish), with localised URLs and content fetched in the chosen language.
- Server-side rendering of the authenticated pages, with data prefetched on the server.
- Keyboard navigation and screen-reader labels on the interactive components.
- Cookie-free usage statistics, described on the [privacy page](https://foundit-fullstack.onrender.com/privacy).

---

## Tech stack

| Layer          | Technology                                                              |
| -------------- | ----------------------------------------------------------------------- |
| Frontend       | Nuxt 4, Vue 3, TypeScript, Tailwind CSS 3                               |
| State and data | Pinia, TanStack Query (vue-query)                                       |
| i18n           | `@nuxtjs/i18n` — English (default), Swedish, Spanish                    |
| Backend        | Node.js 26, Express 5, TypeScript, Zod 4                                |
| Database       | PostgreSQL 18 (Docker locally and in CI, Neon in production), Prisma 7  |
| Authentication | Better Auth — email and password, Google OAuth                          |
| External data  | TMDB API v3; streaming availability by JustWatch, through TMDB          |
| Monorepo       | pnpm 11 workspaces, with shared types in `packages/types`               |
| Testing        | Vitest, Supertest (API), `@nuxt/test-utils` and Vue Test Utils (web)    |
| CI/CD          | GitHub Actions, CodeQL, Dependabot                                      |
| Hosting        | Render (one Docker web service), Neon (PostgreSQL), Cloudflare in front |
| Design         | Figma                                                                   |

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser"]

    subgraph Render["Render — one Docker web service"]
        direction TB
        Express["Express 5 API<br/>/api/v1, /health"]
        Nuxt["Nuxt 4 (Nitro)<br/>server-side rendering"]
        Express -- "every other route" --> Nuxt
        Nuxt -- "SSR data over loopback" --> Express
    end

    Browser -- "HTTPS, session cookie" --> Express
    Express -- "Prisma 7 + pg" --> Neon[("Neon<br/>PostgreSQL")]
    Express -- "Bearer token" --> TMDB["TMDB API v3<br/>(JustWatch data)"]
```

**One origin for both apps.** In production the Express app serves the Nuxt build: static files first, then Nitro's handler for every route that is not part of the API. The browser talks to a single origin, which keeps Better Auth's session cookie first-party, and server-side rendering calls the API over loopback.

**API-first.** The frontend never calls TMDB. Every request goes through the API, which normalises TMDB's data, cross-references it with the user's subscriptions, and is the only place the TMDB token exists.

### Repository structure

```
foundit-fullstack/
├── apps/
│   ├── api/                 Express API (port 3001)
│   │   ├── prisma/          schema, migrations, seed
│   │   └── src/
│   │       ├── routes/      path, verb, auth        ┐
│   │       ├── controllers/ parse with Zod, respond ├ catalog · profile · library
│   │       ├── services/    logic and I/O           ┘
│   │       ├── lib/         auth, prisma, tmdb, cache
│   │       └── middleware/  error handler, rate limiting
│   └── web/                 Nuxt 4 app (port 3000)
│       ├── app/             pages, components, composables, stores, plugins
│       └── i18n/locales/    en.json, sv.json, es.json
├── packages/types/          @foundit/types, shared by both apps
├── docs/                    data model, test round
├── Dockerfile               builds both apps into one image
└── docker-compose.yml       local PostgreSQL
```

The data model is in [`docs/data-model.png`](docs/data-model.png) (source: [`data-model.dbml`](docs/data-model.dbml)); `apps/api/prisma/schema.prisma` is the source of truth.

---

## Quick start

You need **Node.js 26.12.1** ([`.nvmrc`](.nvmrc)), **pnpm 11**, **Docker** and a free [TMDB API Read Access Token](https://www.themoviedb.org/settings/api).

```bash
git clone https://github.com/JoseRaul-TR/foundit-fullstack.git
cd foundit-fullstack
pnpm install

cp .env.example .env                    # then set TMDB_API_KEY and BETTER_AUTH_SECRET
cp apps/web/.env.example apps/web/.env

pnpm db:up                              # PostgreSQL in Docker
pnpm --filter foundit-api db:migrate
pnpm dev                                # web on :3000, API on :3001
```

`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` ship with placeholders that let the API start; Google sign-in needs real credentials. Every variable, the seed, the tests and the deployment are in the [development guide](docs/DEVELOPMENT.md).

---

## Documentation

| Document                                                         | Contents                                                                                                       |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [Development guide](docs/DEVELOPMENT.md)                         | Local setup, environment variables, scripts, testing and CI, deployment                                        |
| [API reference](docs/API.md)                                     | Every endpoint, with its responses, status codes, error codes and messages                                     |
| [`DEVLOG.md`](DEVLOG.md)                                         | Day-by-day development log: decisions, problems, measurements (entries before 14 November 2026 are in Swedish) |
| [Test round](docs/test-round-2026-08/README.md)                  | Method and results of the open test round, August–September 2026                                               |
| [Data model](docs/data-model.png)                                | Entity diagram (source: [`data-model.dbml`](docs/data-model.dbml))                                             |
| [`CLAUDE.md`](CLAUDE.md)                                         | Conventions and architecture notes for contributors                                                            |
| [Project board](https://github.com/users/JoseRaul-TR/projects/4) | Issues, milestones and status                                                                                  |

---

## Future work

The application was closed for delivery on 1 December 2026. What comes next is on the board under the **After delivery** milestone, among it:

- **A URL for every title** ([#219](https://github.com/JoseRaul-TR/foundit-fullstack/issues/219)), so a film or series can be shared and opened directly
- **Email**: address verification, password reset and account linking ([#290](https://github.com/JoseRaul-TR/foundit-fullstack/issues/290), [#291](https://github.com/JoseRaul-TR/foundit-fullstack/issues/291), [#292](https://github.com/JoseRaul-TR/foundit-fullstack/issues/292))
- **Release management** with versioned releases instead of one deploy per merge ([#411](https://github.com/JoseRaul-TR/foundit-fullstack/issues/411))
- **Hardening** found in the November audit: rate limiting on server-rendered pages, cache limits, a non-root container ([#375](https://github.com/JoseRaul-TR/foundit-fullstack/issues/375)–[#381](https://github.com/JoseRaul-TR/foundit-fullstack/issues/381))
- **Product ideas**: in-app notifications for new seasons, a light theme, episode-level tracking, an import from other services ([#304](https://github.com/JoseRaul-TR/foundit-fullstack/issues/304), [#389](https://github.com/JoseRaul-TR/foundit-fullstack/issues/389)–[#397](https://github.com/JoseRaul-TR/foundit-fullstack/issues/397))

---

## Acknowledgements

- Film and series data from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
- Streaming availability data by [JustWatch](https://www.justwatch.com/), through TMDB.

---

## License

[MIT](LICENSE) © José Raúl Tenza Ramírez
