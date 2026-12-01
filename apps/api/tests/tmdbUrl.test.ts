// apps/api/tests/tmdbUrl.test.ts
//
// buildTmdbUrl is the one place a TMDB request URL is built, so it is where
// the request cannot be pointed anywhere but TMDB (code scanning alert #3).
// No database and no network: a pure function.
import { describe, it, expect } from "vitest";
import { buildTmdbUrl } from "@/lib/tmdb";

describe("buildTmdbUrl", () => {
  it.each([
    "/movie/550",
    "/tv/1399/season/2",
    "/tv/1399/recommendations",
    "/watch/providers/regions",
    "/search/multi",
    "/certification/movie/list",
    "movie/550",
  ])("accepts the path %s", (path) => {
    const url = new URL(buildTmdbUrl(path, {}));
    expect(url.origin).toBe("https://api.themoviedb.org");
    expect(url.pathname).toBe(`/3${path.startsWith("/") ? "" : "/"}${path}`);
  });

  it.each([
    "/movie/../account",
    "/movie/550?api_key=x",
    "/movie/550#x",
    "//evil.example.com/x",
    "/movie/550/@evil.example.com",
    "/movie/abc-def",
    "/movie/550/",
    "/Movie/550",
    "",
  ])("rejects the path %j", (path) => {
    expect(() => buildTmdbUrl(path, {})).toThrow("Invalid TMDB path");
  });

  it("puts parameters in the query string, encoded, and skips undefined", () => {
    const url = new URL(
      buildTmdbUrl("/search/multi", {
        query: "../x?y#z",
        page: 2,
        include_adult: false,
        region: undefined,
      }),
    );
    expect(url.pathname).toBe("/3/search/multi");
    expect(url.searchParams.get("query")).toBe("../x?y#z");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("include_adult")).toBe("false");
    expect(url.searchParams.has("region")).toBe(false);
  });
});
