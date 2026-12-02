# FoundIt API reference

[← README](../README.md) · [Development guide](DEVELOPMENT.md)

Versioned endpoints live under `/api/v1`. Every endpoint accepts `lang` (`en`, `sv` or `es`); an unknown value falls back to `en`. Every success is `200`.

## Response format

```jsonc
// Success
{ "success": true, "data": { /* … */ } }

// Error — formatted in one place, middleware/errorHandler.ts
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "statusCode": 400,
    "details": [{ "field": "q", "message": "q must be at least 3 characters" }]
  }
}
```

`details` is only present on validation errors.

## Errors any endpoint can return

| Status | `code`              | `message`                                   | When                                                                                                  |
| :----: | ------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
|  400   | `VALIDATION_ERROR`  | `Validation failed`                         | A path parameter, query parameter or body field fails its Zod schema. `details` lists the fields      |
|  401   | `UNAUTHORIZED`      | `Unauthorized`                              | An endpoint marked **yes** under Auth is called without a valid session                               |
|  404   | `NOT_FOUND`         | `Route <METHOD> <path> not found`           | No route matches                                                                                      |
|  429   | `TOO_MANY_REQUESTS` | `Too many requests, please try again later` | Rate limit exceeded on `/api/v1` or on the sign-in endpoints. `RateLimit-*` headers say when to retry |
|  500   | `INTERNAL_ERROR`    | `Internal Server Error`                     | An unexpected error. Outside production the message is the error's own                                |

## Errors from TMDB-backed endpoints

Endpoints that read from TMDB (everything under Catalog below, and the watchlist, history and ratings lists, which add TMDB data to each item) can also return:

| Status | `code`           | `message`                                  | When                                                           |
| :----: | ---------------- | ------------------------------------------ | -------------------------------------------------------------- |
|  404   | `NOT_FOUND`      | `Resource not found on TMDB`               | The film, series, season or person does not exist on TMDB      |
|  502   | `INTERNAL_ERROR` | `TMDB request failed with status <status>` | TMDB answered with an error: invalid token, rate limit, outage |
|  503   | `INTERNAL_ERROR` | `TMDB API is unreacheable`                 | TMDB could not be reached, or did not answer within 10 s       |

`502` and `503` carry `INTERNAL_ERROR` because the error handler has no code of its own for them.

## Health

| Endpoint            | Success                                                    | Errors                                                                       |
| ------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `GET /health`       | `{ "status": "ok", "timestamp", "environment" }`           | —                                                                            |
| `GET /health/ready` | `{ "status": "ok", "database": "reachable", "timestamp" }` | `503` `{ "status": "error", "database": "unreachable", "timestamp" }`; `429` |

Both are unversioned and do not use the `{ success, data }` envelope.

## Catalog

| Endpoint                                | Auth     | Success `data`                                                                       | Endpoint-specific errors                                                             |
| --------------------------------------- | -------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `GET /search?q=&type=&page=`            | —        | A page of films, series and people. `type`: `multi`, `movie`, `series`, `person`     | `400 VALIDATION_ERROR` — `q` shorter than 3 characters, `page` outside 1–500         |
| `GET /movies/:id`                       | optional | The film, with providers per country; `subscribed` and the user's state if signed in | `404 NOT_FOUND` — `Resource not found on TMDB`                                       |
| `GET /movies/:id/recommendations?page=` | —        | A page of recommendations (page 2 onwards)                                           | —                                                                                    |
| `GET /series/:id`                       | optional | The series, as for films, with its seasons                                           | `404 NOT_FOUND` — `Resource not found on TMDB`                                       |
| `GET /series/:id/recommendations?page=` | —        | A page of recommendations                                                            | —                                                                                    |
| `GET /series/:id/season/:n`             | —        | One season and its episodes                                                          | `404 NOT_FOUND` — `Resource not found on TMDB`                                       |
| `GET /people/:id`                       | —        | The person and their credits                                                         | `404 NOT_FOUND` — `Resource not found on TMDB`                                       |
| `GET /genres`                           | —        | `{ movie, tv }` genre lists                                                          | —                                                                                    |
| `GET /countries`                        | —        | Countries TMDB has provider data for                                                 | —                                                                                    |
| `GET /providers`                        | —        | Streaming services in a country                                                      | —                                                                                    |
| `GET /certifications`                   | —        | Age certifications for a country and media type                                      | —                                                                                    |
| `GET /discover/movies`                  | **yes**  | A page of films matching the filters                                                 | —                                                                                    |
| `GET /discover/series`                  | **yes**  | A page of series matching the filters                                                | `400 BAD_REQUEST` — `Unknown series certification "<value>" for country "<country>"` |

## Profile

| Endpoint                                            | Auth    | Success `data`                                                                 | Endpoint-specific errors                                                                                                                                          |
| --------------------------------------------------- | ------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /profile`                                      | **yes** | The profile                                                                    | —                                                                                                                                                                 |
| `PUT /profile`                                      | **yes** | The updated profile                                                            | —                                                                                                                                                                 |
| `DELETE /profile`                                   | **yes** | No `data`: `{ "success": true }`. The account and everything in it are deleted | —                                                                                                                                                                 |
| `GET /profile/countries`                            | **yes** | The user's countries                                                           | —                                                                                                                                                                 |
| `POST /profile/countries`                           | **yes** | The updated list                                                               | `400 BAD_REQUEST` — `Invalid country code`                                                                                                                        |
| `DELETE /profile/countries/:code`                   | **yes** | The updated list. The country's services go with it                            | —                                                                                                                                                                 |
| `GET /profile/services`                             | **yes** | The user's services                                                            | —                                                                                                                                                                 |
| `POST /profile/services`                            | **yes** | The updated list                                                               | `400 BAD_REQUEST` — `Country not configured for this user. Add it via POST /api/v1/profile/countries first.` <br> `404 NOT_FOUND` — `Streaming service not found` |
| `DELETE /profile/services/:providerId/:countryCode` | **yes** | The updated list                                                               | —                                                                                                                                                                 |
| `GET /profile/media-state`                          | **yes** | Watchlist and watched state, as ids                                            | —                                                                                                                                                                 |

## Library

| Endpoint                                           | Auth    | Success `data`                                         | Endpoint-specific errors                     |
| -------------------------------------------------- | ------- | ------------------------------------------------------ | -------------------------------------------- |
| `GET /watchlist`                                   | **yes** | A page of the watchlist                                | —                                            |
| `POST /watchlist`                                  | **yes** | The item. Adding it twice is harmless                  | —                                            |
| `DELETE /watchlist/:tmdbId/:mediaType`             | **yes** | `null`                                                 | `404 NOT_FOUND` — `Watchlist item not found` |
| `GET /history`                                     | **yes** | A page of the viewing history                          | —                                            |
| `POST /history/movie`                              | **yes** | The watched item                                       | —                                            |
| `DELETE /history/movie/:tmdbId`                    | **yes** | `null`. Removing a film not in the history is harmless | —                                            |
| `POST /history/season`                             | **yes** | The watched season                                     | —                                            |
| `DELETE /history/season/:tmdbShowId/:seasonNumber` | **yes** | `null`                                                 | —                                            |
| `GET /ratings`                                     | **yes** | A page of the user's ratings                           | —                                            |
| `POST /ratings`                                    | **yes** | The rating, created or updated (1–10)                  | —                                            |
| `DELETE /ratings/:tmdbId/:mediaType`               | **yes** | `null`                                                 | `404 NOT_FOUND` — `Rating not found`         |

## Authentication

`/api/v1/auth/*` is [Better Auth](https://www.better-auth.com/)'s own handler: sign-up, sign-in with email or Google, sign-out, session and password change. Its errors use Better Auth's format, `{ "message", "code" }` — for example `INVALID_EMAIL_OR_PASSWORD`, `USER_ALREADY_EXISTS` or `INVALID_PASSWORD` — not the envelope above. The rate limit in front of the credential endpoints is ours and answers with the `429` above.

## Known gaps

Two cases answer `500` where a `4xx` would be correct. Both are open:

- A malformed JSON body, an oversized body or a compressed body ([#373](https://github.com/JoseRaul-TR/foundit-fullstack/issues/373))
- An id outside the integer range, or a malformed Discover filter ([#386](https://github.com/JoseRaul-TR/foundit-fullstack/issues/386))
