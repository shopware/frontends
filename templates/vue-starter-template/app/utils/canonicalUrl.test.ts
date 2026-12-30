import { describe, expect, it } from "vitest";

import { buildCanonicalUrl } from "./canonicalUrl";

const ORIGIN = "https://request.test";

describe("buildCanonicalUrl", () => {
  it("uses the request origin and drops the hash", () => {
    expect(buildCanonicalUrl("/chair?p=2#reviews", ORIGIN)).toBe(
      "https://request.test/chair?p=2",
    );
  });

  it("prefers the site URL", () => {
    expect(buildCanonicalUrl("/chair", ORIGIN, "https://shop.test/")).toBe(
      "https://shop.test/chair",
    );
  });

  it("keeps a sub-path of the site URL", () => {
    expect(buildCanonicalUrl("/chair", ORIGIN, "https://shop.test/store")).toBe(
      "https://shop.test/store/chair",
    );
  });

  it.each(["shop.test", "localhost:3000", "ftp://shop.test", ""])(
    "ignores the site URL %j",
    (siteUrl) => {
      expect(buildCanonicalUrl("/chair", ORIGIN, siteUrl)).toBe(
        "https://request.test/chair",
      );
    },
  );
});
